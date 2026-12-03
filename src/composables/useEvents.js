// Événements + votes en temps réel (Firestore)
import { ref, watch, onUnmounted } from 'vue'
import {
  collection, query, orderBy, where, onSnapshot,
  doc, runTransaction, serverTimestamp, increment,
} from 'firebase/firestore'
import { db } from '../firebase'

export function useEvents(user) {
  const events = ref([])
  const myVotes = ref({}) // { [eventId]: 'yes' | 'no' }
  const loading = ref(true)
  const error = ref('')
  let unsubs = []

  const stop = () => { unsubs.forEach((u) => u()); unsubs = [] }

  // On écoute Firestore uniquement quand l'étudiant est connecté
  watch(user, (u) => {
    stop()
    if (!u) { events.value = []; myVotes.value = {}; return }
    loading.value = true

    unsubs.push(onSnapshot(
      query(collection(db, 'events'), orderBy('date', 'asc')),
      (snap) => {
        events.value = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
        loading.value = false
      },
      (e) => { error.value = e.message; loading.value = false },
    ))

    unsubs.push(onSnapshot(
      query(collection(db, 'votes'), where('userId', '==', u.uid)),
      (snap) => {
        myVotes.value = Object.fromEntries(snap.docs.map((d) => [d.data().eventId, d.data().vote]))
      },
    ))
  }, { immediate: true })

  onUnmounted(stop)

  /**
   * Vote "yes" ou "no". Transaction atomique :
   *  - l'ID du vote = uid_eventId  => impossible de voter deux fois
   *  - le compteur de l'événement est incrémenté dans la même transaction
   */
  async function vote(eventId, choice) {
    const uid = user.value.uid
    const voteRef = doc(db, 'votes', `${uid}_${eventId}`)
    const eventRef = doc(db, 'events', eventId)

    await runTransaction(db, async (tx) => {
      if ((await tx.get(voteRef)).exists()) throw new Error('Vous avez déjà voté pour cet événement.')
      tx.set(voteRef, { eventId, userId: uid, vote: choice, createdAt: serverTimestamp() })
      tx.update(eventRef, {
        [choice === 'yes' ? 'yesVotes' : 'noVotes']: increment(1),
        updatedAt: serverTimestamp(),
      })
    })
  }

  return { events, myVotes, loading, error, vote }
}

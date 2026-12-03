<script setup>
import { ref, computed } from 'vue'
import { useAuth } from './composables/useAuth'
import { useEvents } from './composables/useEvents'
import AuthForm from './components/AuthForm.vue'
import EventCard from './components/EventCard.vue'

const { user, ready, logout, resendVerification } = useAuth()
const { events, myVotes, loading, error, vote } = useEvents(user)

const votingId = ref(null)
const message = ref('')
const verified = computed(() => user.value?.emailVerified)

async function onVote(eventId, choice) {
  message.value = ''
  votingId.value = eventId
  try {
    await vote(eventId, choice)
  } catch (e) {
    message.value = e.message
  } finally {
    votingId.value = null
  }
}

// Recharge l'état après clic sur le lien de vérification reçu par e-mail
async function refreshUser() {
  await user.value.reload()
  location.reload()
}
</script>

<template>
  <p v-if="!ready" class="center muted">Chargement…</p>

  <main v-else-if="!user" class="center"><AuthForm /></main>

  <template v-else>
    <header class="top">
      <strong class="logo">UM6P Vote</strong>
      <span class="muted user">{{ user.email }}</span>
      <button class="link" @click="logout">Se déconnecter</button>
    </header>

    <main class="wrap">
      <div v-if="!verified" class="notice">
        <p>Vérifiez votre e-mail pour pouvoir voter : un lien vous a été envoyé.</p>
        <button class="link" @click="resendVerification">Renvoyer l'e-mail</button>
        <button class="link" @click="refreshUser">J'ai vérifié</button>
      </div>

      <h1>Événements proposés</h1>
      <p v-if="message || error" class="error" role="alert">{{ message || error }}</p>
      <p v-if="loading" class="muted">Chargement des événements…</p>
      <p v-else-if="!events.length" class="muted">Aucun événement pour le moment.</p>

      <section class="grid">
        <EventCard v-for="e in events" :key="e.id" :event="e" :my-vote="myVotes[e.id]"
                   :busy="votingId === e.id" :can-vote="verified" @vote="(c) => onVote(e.id, c)" />
      </section>
    </main>
  </template>
</template>

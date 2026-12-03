// Authentification : inscription / connexion / déconnexion (état partagé)
import { ref } from 'vue'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth'
import { auth } from '../firebase'

const ALLOWED = (import.meta.env.VITE_ALLOWED_DOMAIN || 'um6p.ma').toLowerCase()
export const ALLOWED_DOMAIN = ALLOWED // utilisé par le formulaire pour afficher le domaine

const user = ref(null)
const ready = ref(false) // true quand Firebase a répondu une première fois

onAuthStateChanged(auth, (u) => {
  user.value = u
  ready.value = true
})

/** Vérifie que l'e-mail appartient au domaine universitaire (ou un sous-domaine) */
export function isUniversityEmail(email) {
  const domain = email.trim().toLowerCase().split('@')[1] || ''
  return domain === ALLOWED || domain.endsWith('.' + ALLOWED)
}

const ERRORS = {
  'auth/email-already-in-use': 'Un compte existe déjà avec cet e-mail.',
  'auth/invalid-credential': 'E-mail ou mot de passe incorrect.',
  'auth/weak-password': 'Mot de passe trop court (6 caractères minimum).',
  'auth/too-many-requests': 'Trop de tentatives. Réessayez dans quelques minutes.',
  'auth/network-request-failed': 'Problème de connexion réseau.',
}
export const authMessage = (e) => ERRORS[e.code] || e.message

export function useAuth() {
  async function signUp(email, password) {
    if (!isUniversityEmail(email)) {
      throw new Error(`Utilisez votre adresse universitaire (@${ALLOWED}).`)
    }
    const { user: u } = await createUserWithEmailAndPassword(auth, email.trim(), password)
    await sendEmailVerification(u)
  }

  async function signIn(email, password) {
    if (!isUniversityEmail(email)) {
      throw new Error(`Utilisez votre adresse universitaire (@${ALLOWED}).`)
    }
    await signInWithEmailAndPassword(auth, email.trim(), password)
  }

  const resendVerification = () => sendEmailVerification(auth.currentUser)
  const logout = () => signOut(auth)

  return { user, ready, signUp, signIn, logout, resendVerification }
}
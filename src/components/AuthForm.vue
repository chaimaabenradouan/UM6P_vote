<script setup>
// Formulaire de connexion / inscription
import { ref } from 'vue'
import { useAuth, authMessage, ALLOWED_DOMAIN } from '../composables/useAuth'

const { signIn, signUp } = useAuth()
const mode = ref('login') // 'login' | 'signup'
const email = ref('')
const password = ref('')
const error = ref('')
const busy = ref(false)

async function submit() {
  error.value = ''
  busy.value = true
  try {
    mode.value === 'login'
      ? await signIn(email.value, password.value)
      : await signUp(email.value, password.value)
  } catch (e) {
    error.value = authMessage(e)
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <form class="auth" @submit.prevent="submit">
    <h1>{{ mode === 'login' ? 'Connexion' : 'Créer un compte' }}</h1>
    <p class="muted">Utilisez votre adresse e-mail universitaire (@{{ ALLOWED_DOMAIN }}).</p>

    <label for="email">E-mail universitaire</label>
    <input id="email" v-model="email" type="email" autocomplete="email"
           :placeholder="`prenom.nom@${ALLOWED_DOMAIN}`" required />

    <label for="pwd">Mot de passe</label>
    <input id="pwd" v-model="password" type="password" minlength="6" required
           :autocomplete="mode === 'login' ? 'current-password' : 'new-password'" />

    <p v-if="error" class="error" role="alert">{{ error }}</p>

    <button class="btn primary" :disabled="busy">
      {{ mode === 'login' ? 'Se connecter' : "S'inscrire" }}
    </button>

    <button type="button" class="link" @click="mode = mode === 'login' ? 'signup' : 'login'">
      {{ mode === 'login' ? 'Pas de compte ? Inscrivez-vous' : 'Déjà inscrit ? Connectez-vous' }}
    </button>
  </form>
</template>
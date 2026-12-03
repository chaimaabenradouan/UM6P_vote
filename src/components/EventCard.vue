<script setup>
// Carte d'un événement : infos, compteurs et boutons de vote
import { computed } from 'vue'

const props = defineProps({
  event: { type: Object, required: true },
  myVote: { type: String, default: null }, // 'yes' | 'no' | null
  busy: Boolean,
  canVote: Boolean,
})
defineEmits(['vote'])

const yes = computed(() => props.event.yesVotes ?? 0)
const no = computed(() => props.event.noVotes ?? 0)
const yesPct = computed(() => (yes.value + no.value ? Math.round((yes.value / (yes.value + no.value)) * 100) : 0))

const dateLabel = computed(() => {
  const d = new Date(props.event.date?.toDate ? props.event.date.toDate() : props.event.date)
  return isNaN(d) ? '' : new Intl.DateTimeFormat('fr-FR', { dateStyle: 'full', timeStyle: 'short' }).format(d)
})
</script>

<template>
  <article class="card">
    <img v-if="event.img" :src="event.img" :alt="event.title" loading="lazy" />
    <div class="body">
      <p class="badge" :class="{ free: event.isFree }">
        {{ event.isFree ? 'Gratuit' : `${event.Price ?? event.price} MAD` }}
      </p>
      <h2>{{ event.title }}</h2>
      <time class="muted">{{ dateLabel }}</time>
      <p>{{ event.description }}</p>

      <div class="bar" role="img" :aria-label="`${yesPct}% de Yes`">
        <span :style="{ width: yesPct + '%' }"></span>
      </div>
      <div class="counts">
        <strong class="yes">Yes {{ yes }}</strong>
        <strong class="no">No {{ no }}</strong>
      </div>

      <div class="actions">
        <button class="btn yes" :class="{ chosen: myVote === 'yes' }"
                :disabled="busy || !!myVote || !canVote" @click="$emit('vote', 'yes')">Yes</button>
        <button class="btn no" :class="{ chosen: myVote === 'no' }"
                :disabled="busy || !!myVote || !canVote" @click="$emit('vote', 'no')">No</button>
      </div>
      <p class="muted voted">{{ myVote ? `Vous avez voté « ${myVote === 'yes' ? 'Yes' : 'No'} ».` : '' }}</p>
    </div>
  </article>
</template>

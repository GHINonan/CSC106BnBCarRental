<script setup>
import { onMounted, ref } from 'vue'

defineProps({
  sections: {
    type: Array,
    required: true,
  },
  submitted: {
    type: Boolean,
    required: true,
  },
})

const emit = defineEmits(['back', 'submit'])
const heading = ref(null)

onMounted(() => heading.value?.focus())
</script>

<template>
  <section aria-labelledby="finalization-heading">
    <h2 id="finalization-heading" ref="heading" tabindex="-1">Finalization</h2>
    <p class="review-intro">Review your details before sending the request.</p>

    <div class="review-sections">
      <section v-for="section in sections" :key="section.title" class="review-section">
        <h3>{{ section.title }}</h3>
        <dl class="review-details">
          <div v-for="item in section.items" :key="item.label">
            <dt>{{ item.label }}</dt>
            <dd>{{ item.value }}</dd>
          </div>
        </dl>
      </section>
    </div>

    <p class="privacy-note">This prototype does not send or save your information.</p>
    <p v-if="submitted" class="booking-message" role="status">
      Demo request complete. Nothing was sent or saved.
    </p>
    <div class="booking-actions">
      <v-btn variant="text" @click="emit('back')">Back</v-btn>
      <v-btn color="primary" :disabled="submitted" @click="emit('submit')"> Request booking </v-btn>
    </div>
  </section>
</template>

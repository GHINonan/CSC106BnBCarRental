<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { prepareLicenseNavigation } from '../../services/licenses'

const props = defineProps({
  sections: {
    type: Array,
    required: true,
  },
  credentials: { type: Object, default: null },
  submitting: Boolean,
  error: { type: String, default: '' },
})

const emit = defineEmits(['back', 'submit'])
const heading = ref(null)
const router = useRouter()

async function proceedToLicense() {
  if (!props.credentials) return
  prepareLicenseNavigation(props.credentials.booking_reference, props.credentials.booking_passcode)
  await router.push({ name: 'driver-license' })
}

onMounted(() => heading.value?.focus())
</script>

<template>
  <section aria-labelledby="finalization-heading">
    <h2 id="finalization-heading" ref="heading" tabindex="-1">Finalization</h2>
    <p v-if="!credentials" class="review-intro">Review your details before sending the request.</p>

    <div v-if="!credentials" class="review-sections">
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

    <template v-if="credentials">
      <v-alert type="success" variant="tonal" class="my-4">
        Booking submitted! Upload your license document for administrator verification before booking approval.
      </v-alert>
      <dl class="review-details my-5">
        <div><dt>Booking reference</dt><dd class="credential">{{ credentials.booking_reference }}</dd></div>
        <div><dt>Passcode</dt><dd class="credential">{{ credentials.booking_passcode }}</dd></div>
      </dl>
      <p class="privacy-note">Save both credentials somewhere safe. The passcode is shown only now and is required to track your booking.</p>
      <div class="booking-actions flex-wrap">
        <v-btn color="primary" @click="proceedToLicense">Upload driver's license</v-btn>
        <v-btn :to="{ name: 'track-booking' }" color="primary" variant="outlined">Check bookings</v-btn>
        <v-btn to="/" variant="text">Back to home</v-btn>
      </div>
    </template>
    <template v-else>
      <p class="privacy-note">Submitting creates a pending rental request. Approval is not automatic.</p>
      <v-alert v-if="error" type="error" variant="tonal" class="my-4">{{ error }}</v-alert>
      <div class="booking-actions">
        <v-btn variant="text" :disabled="submitting" @click="emit('back')">Back</v-btn>
        <v-btn color="primary" :loading="submitting" :disabled="submitting" @click="emit('submit')">Request booking</v-btn>
      </div>
    </template>
  </section>
</template>

<style scoped>
.credential { overflow-wrap: anywhere; font-family: monospace; user-select: all; }
</style>

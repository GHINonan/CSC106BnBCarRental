<script setup>
import { computed, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import BookingDateStep from '../components/booking/BookingDateStep.vue'
import BookingVehicleStep from '../components/booking/BookingVehicleStep.vue'
import BookingRenterStep from '../components/booking/BookingRenterStep.vue'
import BookingReviewStep from '../components/booking/BookingReviewStep.vue'
import { findAvailableVehicles, requestBooking, formatDate, formatRate } from '../services/rentals'

const stepLabels = ['Rental Date', 'Vehicles', 'Renter Information', 'Finalization']
const activeStep = ref(1)
const pickupDate = ref('')
const returnDate = ref('')
const selectedVehicleId = ref('')
const renter = ref({ name: '', email: '', phone: '' })
const credentials = ref(null)
const availableVehicles = ref([])
const loading = ref(false)
const submitting = ref(false)
const availabilityError = ref('')
const bookingError = ref('')

const selectedVehicle = computed(() =>
  availableVehicles.value.find((vehicle) => vehicle.id === selectedVehicleId.value),
)

const reviewSections = computed(() => [
  {
    title: 'Rental dates',
    items: [
      { label: 'Pickup', value: formatDate(pickupDate.value) },
      { label: 'Return', value: formatDate(returnDate.value) },
    ],
  },
  {
    title: 'Vehicle',
    items: [
      {
        label: 'Selected vehicle',
        value: selectedVehicle.value?.name ?? '—',
      },
      { label: 'Type', value: selectedVehicle.value?.type ?? '—' },
      { label: 'Daily rate', value: `${formatRate(selectedVehicle.value?.dailyRate ?? 0)} / day` },
    ],
  },
  {
    title: 'Renter information',
    items: [
      { label: 'Name', value: renter.value.name },
      { label: 'Email', value: renter.value.email },
      { label: 'Phone', value: renter.value.phone },
    ],
  },
])

watch([pickupDate, returnDate], () => {
  selectedVehicleId.value = ''
  availableVehicles.value = []
  availabilityError.value = ''
})

async function checkAvailability() {
  if (loading.value) return
  loading.value = true
  availabilityError.value = ''
  selectedVehicleId.value = ''
  const pickup = pickupDate.value
  const returnOn = returnDate.value
  try {
    const results = await findAvailableVehicles(pickup, returnOn)
    if (pickup !== pickupDate.value || returnOn !== returnDate.value) return
    availableVehicles.value = results
    activeStep.value = 2
  } catch (error) {
    availabilityError.value = error.message || 'Unable to check availability. Try again.'
  } finally {
    loading.value = false
  }
}

async function submit() {
  if (submitting.value || credentials.value || !selectedVehicle.value) return
  submitting.value = true
  bookingError.value = ''
  try {
    credentials.value = await requestBooking(
      selectedVehicleId.value, pickupDate.value, returnDate.value, renter.value,
    )
  } catch (error) {
    bookingError.value = error.message || 'Booking could not be submitted. Try again.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <v-main class="booking-page">
    <v-container class="booking-container">
      <header class="booking-header">
        <RouterLink class="booking-brand" to="/" aria-label="BnB Car Rental System home">
          <span class="booking-brand-mark">B</span>
          <span>BnB Car Rental System</span>
        </RouterLink>
        <RouterLink class="booking-back-link" to="/">Back to home</RouterLink>
      </header>

      <div class="booking-content">
        <div class="booking-heading">
          <p class="booking-eyebrow">BOOK A RENTAL</p>
          <h1>Request a rental</h1>
          <p>Choose your dates, select a vehicle, and review your request.</p>
        </div>

        <ol class="booking-steps" aria-label="Booking steps">
          <li
            v-for="(label, index) in stepLabels"
            :key="label"
            :aria-current="activeStep === index + 1 ? 'step' : undefined"
            :class="{
              'booking-step-active': activeStep === index + 1,
              'booking-step-complete': activeStep > index + 1,
            }"
          >
            <span class="step-number">{{ index + 1 }}</span>
            <span>{{ label }}</span>
          </li>
        </ol>

        <section class="booking-panel">
          <BookingDateStep
            v-if="activeStep === 1"
            v-model:pickup-date="pickupDate"
            v-model:return-date="returnDate"
            :loading="loading"
            :server-error="availabilityError"
            @next="checkAvailability"
          />
          <BookingVehicleStep
            v-else-if="activeStep === 2"
            v-model:selected-vehicle-id="selectedVehicleId"
            :vehicles="availableVehicles"
            @back="activeStep = 1"
            @next="activeStep = 3"
          />
          <BookingRenterStep
            v-else-if="activeStep === 3"
            v-model:email="renter.email"
            v-model:name="renter.name"
            v-model:phone="renter.phone"
            @back="activeStep = 2"
            @next="activeStep = 4"
          />
          <BookingReviewStep
            v-else
            :sections="reviewSections"
            :credentials="credentials"
            :submitting="submitting"
            :error="bookingError"
            @back="activeStep = 3"
            @submit="submit"
          />
        </section>
      </div>
    </v-container>
  </v-main>
</template>

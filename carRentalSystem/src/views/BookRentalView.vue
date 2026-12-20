<script setup>
import { computed, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import BookingDateStep from '../components/booking/BookingDateStep.vue'
import BookingVehicleStep from '../components/booking/BookingVehicleStep.vue'
import BookingRenterStep from '../components/booking/BookingRenterStep.vue'
import BookingReviewStep from '../components/booking/BookingReviewStep.vue'
import { demoBookings, demoVehicles } from '../data/demoRentalData'

const stepLabels = ['Rental Date', 'Vehicles', 'Renter Information', 'Finalization']
const activeStep = ref(1)
const pickupDate = ref('')
const returnDate = ref('')
const selectedVehicleId = ref('')
const renter = ref({ name: '', email: '', phone: '', licenseFile: null })
const submitted = ref(false)

const availableVehicles = computed(() => {
  if (!pickupDate.value || !returnDate.value || returnDate.value <= pickupDate.value) {
    return []
  }

  return demoVehicles.filter(
    (vehicle) =>
      !demoBookings.some(
        (booking) =>
          booking.vehicleId === vehicle.id &&
          pickupDate.value < booking.returnDate &&
          returnDate.value > booking.pickupDate,
      ),
  )
})

const selectedVehicle = computed(() =>
  demoVehicles.find((vehicle) => vehicle.id === selectedVehicleId.value),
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
        value: `${selectedVehicle.value.make} ${selectedVehicle.value.model}`,
      },
      { label: 'Type', value: selectedVehicle.value.type },
      { label: 'Daily rate', value: `$${selectedVehicle.value.dailyRate} / day` },
    ],
  },
  {
    title: 'Renter information',
    items: [
      { label: 'Name', value: renter.value.name },
      { label: 'Email', value: renter.value.email },
      { label: 'Phone', value: renter.value.phone },
      { label: 'Driver license image', value: renter.value.licenseFile.name },
    ],
  },
])

watch([pickupDate, returnDate], () => {
  selectedVehicleId.value = ''
})

function formatDate(date) {
  return new Date(`${date}T00:00:00`).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}
</script>

<template>
  <v-main class="booking-page">
    <v-container class="booking-container">
      <header class="booking-header">
        <RouterLink class="booking-brand" to="/" aria-label="Driveway home">
          <span class="booking-brand-mark">D</span>
          <span>DRIVEWAY</span>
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
            @next="activeStep = 2"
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
            v-model:license-file="renter.licenseFile"
            v-model:name="renter.name"
            v-model:phone="renter.phone"
            @back="activeStep = 2"
            @next="activeStep = 4"
          />
          <BookingReviewStep
            v-else
            :sections="reviewSections"
            :submitted="submitted"
            @back="activeStep = 3"
            @submit="submitted = true"
          />
        </section>
      </div>
    </v-container>
  </v-main>
</template>

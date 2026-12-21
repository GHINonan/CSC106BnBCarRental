<script setup>
import { onMounted, ref } from 'vue'
import { formatRate } from '../../services/rentals'

defineProps({
  vehicles: {
    type: Array,
    required: true,
  },
})

const selectedVehicleId = defineModel('selectedVehicleId', { required: true })
const emit = defineEmits(['back', 'next'])
const heading = ref(null)
const error = ref('')

onMounted(() => heading.value?.focus())

function continueToRenter() {
  if (!selectedVehicleId.value) {
    error.value = 'Select a vehicle to continue.'
    return
  }

  emit('next')
}

function selectVehicle(vehicleId) {
  selectedVehicleId.value = vehicleId
  error.value = ''
}
</script>

<template>
  <section aria-labelledby="vehicles-heading">
    <h2 id="vehicles-heading" ref="heading" tabindex="-1">Choose a vehicle</h2>
    <p class="availability-note">Vehicles available for your selected rental dates.</p>

    <div
      v-if="vehicles.length"
      class="vehicle-options"
      aria-label="Available vehicles"
      :aria-describedby="error ? 'vehicle-error' : undefined"
      :aria-invalid="Boolean(error)"
      role="group"
    >
      <button
        v-for="vehicle in vehicles"
        :key="vehicle.id"
        :aria-pressed="selectedVehicleId === vehicle.id"
        :class="{ 'vehicle-option-selected': selectedVehicleId === vehicle.id }"
        class="vehicle-option"
        type="button"
        @click="selectVehicle(vehicle.id)"
      >
        <span>
          <strong>{{ vehicle.name }}</strong>
          <small>{{ vehicle.type }}</small>
          <small v-if="vehicle.description">{{ vehicle.description }}</small>
        </span>
        <strong>{{ formatRate(vehicle.dailyRate) }} / day</strong>
      </button>
    </div>
    <p v-else class="availability-note" role="status">
      No vehicles are available for those dates. Choose a different date range.
    </p>

    <p v-if="error" id="vehicle-error" class="booking-message" role="alert">{{ error }}</p>
    <div class="booking-actions">
      <v-btn variant="text" @click="emit('back')">Back</v-btn>
      <v-btn color="primary" :disabled="!vehicles.length" @click="continueToRenter">
        Continue
      </v-btn>
    </div>
  </section>
</template>

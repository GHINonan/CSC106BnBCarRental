<script setup>
import { nextTick, onMounted, ref } from 'vue'

const pickupDate = defineModel('pickupDate', { required: true })
const returnDate = defineModel('returnDate', { required: true })
const heading = ref(null)
const pickupInput = ref(null)
const returnInput = ref(null)
const errors = ref({ pickup: '', return: '' })
const emit = defineEmits(['next'])

const today = new Date()
today.setMinutes(today.getMinutes() - today.getTimezoneOffset())
const minimumDate = today.toISOString().slice(0, 10)

onMounted(() => heading.value?.focus())

function clearError(field) {
  errors.value[field] = ''
}

async function continueToVehicles() {
  errors.value = {
    pickup: !pickupDate.value
      ? 'Select a pickup date.'
      : pickupDate.value < minimumDate
        ? 'Choose today or a later date.'
        : '',
    return: !returnDate.value
      ? 'Select a return date.'
      : pickupDate.value && returnDate.value <= pickupDate.value
        ? 'Return date must be after pickup date.'
        : '',
  }

  const firstError = errors.value.pickup ? pickupInput : returnInput
  if (errors.value.pickup || errors.value.return) {
    await nextTick()
    firstError.value?.focus()
    return
  }

  emit('next')
}
</script>

<template>
  <form class="booking-form" novalidate @submit.prevent="continueToVehicles">
    <h2 ref="heading" tabindex="-1">Rental dates</h2>
    <v-text-field
      ref="pickupInput"
      v-model="pickupDate"
      :error-messages="errors.pickup"
      :min="minimumDate"
      aria-required="true"
      label="Pickup date"
      type="date"
      variant="outlined"
      @update:model-value="clearError('pickup')"
    />
    <v-text-field
      ref="returnInput"
      v-model="returnDate"
      :error-messages="errors.return"
      :min="pickupDate || minimumDate"
      aria-required="true"
      label="Return date"
      type="date"
      variant="outlined"
      @update:model-value="clearError('return')"
    />
    <v-btn class="booking-submit" block color="primary" size="large" type="submit">
      Find available vehicles
    </v-btn>
  </form>
</template>

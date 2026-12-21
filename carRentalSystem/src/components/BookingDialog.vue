<script setup>
import { ref, watch } from 'vue'
import { supabase } from '../supabase'

const props = defineProps({
  modelValue: Boolean,
  vehicle: Object,
  pickupDate: String,
  returnDate: String
})

const emit = defineEmits(['update:modelValue'])

const fullName = ref('')
const phone = ref('')
const email = ref('')
const submitting = ref(false)
const errorMessage = ref('')
const booking = ref(null)

watch(() => props.modelValue, (open) => {
  if (open) {
    fullName.value = ''
    phone.value = ''
    email.value = ''
    errorMessage.value = ''
    booking.value = null
  }
})

async function submitBooking() {
  errorMessage.value = ''

  if (!fullName.value.trim() || !phone.value.trim()) {
    errorMessage.value = 'Please enter your name and phone number.'
    return
  }

  if (submitting.value || booking.value) return

  submitting.value = true

  try {
    const { data, error } = await supabase.rpc('submit_booking', {
      p_vehicle_id: props.vehicle.vehicle_id,
      p_start_date: props.pickupDate,
      p_end_date: props.returnDate,
      p_full_name: fullName.value,
      p_phone: phone.value,
      p_email: email.value || null
    })

    if (error) throw error

    booking.value = data[0]
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    submitting.value = false
  }
}

function closeDialog() {
  if (!submitting.value) {
    emit('update:modelValue', false)
  }
}
</script>

<template>
  <v-dialog
    :model-value="modelValue"
    max-width="550"
    persistent
  >
    <v-card class="pa-5">
      <v-card-title>
        {{ booking ? 'Booking Submitted!' : 'Request a Booking' }}
      </v-card-title>

      <v-card-text v-if="booking">
        <v-alert type="success" class="mb-4">
          Your booking is pending administrator approval.
        </v-alert>

        <p><strong>Booking Reference:</strong></p>
        <p class="mb-4">{{ booking.booking_reference }}</p>

        <p><strong>Passcode:</strong></p>
        <p class="mb-4">{{ booking.booking_passcode }}</p>

        <p>Save both credentials to track your reservation later.</p>
      </v-card-text>

      <v-form v-else @submit.prevent="submitBooking">
        <v-card-text>
          <h3>{{ vehicle?.name }}</h3>
          <p class="mb-5">
            {{ pickupDate }} to {{ returnDate }}
          </p>

          <v-text-field
            v-model="fullName"
            label="Full Name"
            required
          />

          <v-text-field
            v-model="phone"
            label="Phone Number"
            type="tel"
            required
          />

          <v-text-field
            v-model="email"
            label="Email Address (Optional)"
            type="email"
          />

          <v-alert v-if="errorMessage" type="error">
            {{ errorMessage }}
          </v-alert>
        </v-card-text>

        <v-card-actions>
          <v-spacer />

          <v-btn
            :disabled="submitting"
            @click="closeDialog"
          >
            Cancel
          </v-btn>

          <v-btn
            type="submit"
            color="primary"
            variant="flat"
            :loading="submitting"
          >
            Submit Booking
          </v-btn>
        </v-card-actions>
      </v-form>

      <v-card-actions v-if="booking">
        <v-spacer />
        <v-btn color="primary" @click="closeDialog">
          Done
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

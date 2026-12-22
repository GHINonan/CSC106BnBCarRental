<script setup>
import { computed, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { trackBooking, formatDate, formatRate } from '../services/rentals'
import { canSubmitPayment, getPaymentContext, preparePaymentNavigation } from '../services/payments'
import { canSubmitLicense, getDriverLicenseContext, prepareLicenseNavigation } from '../services/licenses'

const router = useRouter()

const reference = ref('')
const passcode = ref('')
const loading = ref(false)
const result = ref(null)
const payment = ref(null)
const license = ref(null)
const licenseError = ref('')
const canUploadLicense = computed(() => canSubmitLicense(license.value))
const paymentError = ref('')
const canPay = computed(() => canSubmitPayment(payment.value))
const error = ref('')

function clearResult() {
  result.value = null
  payment.value = null
  license.value = null
  licenseError.value = ''
  paymentError.value = ''
  error.value = ''
}

async function findBooking() {
  if (loading.value) return
  clearResult()
  if (!reference.value.trim() || !passcode.value.trim()) {
    error.value = 'Enter both your booking reference and passcode.'
    return
  }
  loading.value = true
  try {
    result.value = await trackBooking(reference.value, passcode.value)
    if (!result.value) {
      error.value = 'Booking not found. Check your reference and passcode.'
      return
    }
    try {
      payment.value = await getPaymentContext(reference.value, passcode.value)
      if (!payment.value) paymentError.value = 'Payment details could not be retrieved.'
    } catch {
      // Keep the original booking tracking result accessible if payment lookup fails.
      paymentError.value = 'Unable to retrieve payment details. Try checking your booking again.'
    }
    try {
      license.value = await getDriverLicenseContext(reference.value, passcode.value)
      if (!license.value) licenseError.value = 'License status could not be retrieved.'
    } catch {
      licenseError.value = 'Unable to retrieve license status. Try checking your booking again.'
    }
  } catch (err) {
    error.value = err.message || 'Unable to check booking status.'
  } finally {
    loading.value = false
  }
}

async function proceedToLicense() {
  if (!canSubmitLicense(license.value)) {
    licenseError.value = 'This booking is not eligible for another license upload.'
    return
  }
  prepareLicenseNavigation(reference.value, passcode.value)
  await router.push({ name: 'driver-license' })
}

async function proceedToPayment() {
  if (!canSubmitPayment(payment.value)) {
    paymentError.value = 'This booking is not currently eligible for payment.'
    return
  }
  preparePaymentNavigation(reference.value, passcode.value)
  await router.push({ name: 'payment' })
}

function formatDeadline(value) {
  return value ? new Date(value).toLocaleString('en-PH', { timeZone: 'Asia/Manila' }) + ' (PHT)' : '—'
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
          <h1>Check your booking</h1>
          <p>Use the booking reference and passcode you received when submitting your request.</p>
        </div>
        <section class="booking-panel">
          <form class="booking-form" @submit.prevent="findBooking">
            <v-text-field
              v-model="reference"
              class="booking-field-full"
              label="Booking reference"
              placeholder="BNB-XXXXXXXXXXXXXXXX"
              variant="outlined"
              autocomplete="off"
              :disabled="loading"
              @update:model-value="clearResult"
            />
            <v-text-field
              v-model="passcode"
              class="booking-field-full"
              label="Passcode"
              type="password"
              variant="outlined"
              autocomplete="off"
              :disabled="loading"
              @update:model-value="clearResult"
            />
            <v-btn class="booking-submit" color="primary" block type="submit" :loading="loading" :disabled="loading">
              Check booking
            </v-btn>
          </form>
          <v-alert v-if="error" type="error" variant="tonal" class="mt-4" role="alert">
            {{ error }}
          </v-alert>
          <section v-if="result" class="review-section mt-5" aria-live="polite">
            <h3>Booking details</h3>
            <dl class="review-details">
              <div><dt>Reference</dt><dd>{{ result.booking_reference }}</dd></div>
              <div><dt>Vehicle</dt><dd>{{ result.vehicle_name }}</dd></div>
              <div><dt>Pickup</dt><dd>{{ formatDate(result.start_date) }}</dd></div>
              <div><dt>Return</dt><dd>{{ formatDate(result.end_date) }}</dd></div>
              <div><dt>Status</dt><dd><v-chip size="small" color="primary" variant="tonal">{{ payment?.booking_status ?? result.booking_status }}</v-chip></dd></div>
              <div v-if="result.payment_deadline"><dt>Payment deadline</dt><dd>{{ formatDeadline(result.payment_deadline) }}</dd></div>
              <div v-if="license"><dt>License status</dt><dd><v-chip size="small" color="primary" variant="tonal">{{ license.verification_status || 'Not submitted' }}</v-chip></dd></div>
              <template v-if="payment">
                <div><dt>Payment status</dt><dd><v-chip size="small" color="primary" variant="tonal">{{ payment.payment_status || 'Not submitted' }}</v-chip></dd></div>
                <div v-if="payment.rental_total != null"><dt>Rental total</dt><dd>{{ formatRate(payment.rental_total) }}</dd></div>
              </template>
            </dl>
            <v-alert v-if="licenseError" type="error" variant="tonal" class="mt-4">{{ licenseError }}</v-alert>
            <v-alert v-if="license?.verification_status === 'Submitted' && result.booking_status === 'Pending'" type="info" variant="tonal" class="mt-4">
              Your license document is awaiting administrator review.
            </v-alert>
            <div v-if="canUploadLicense" class="booking-actions">
              <v-btn color="primary" size="large" :disabled="loading" @click="proceedToLicense">
                {{ license.verification_status === 'Rejected' ? 'Resubmit driver license' : 'Upload driver license' }}
              </v-btn>
            </div>
            <v-alert v-if="paymentError" type="error" variant="tonal" class="mt-4">{{ paymentError }}</v-alert>
            <v-alert v-if="payment?.payment_status === 'Submitted'" type="info" variant="tonal" class="mt-4">
              Your payment receipt is awaiting administrator verification.
            </v-alert>
            <p v-if="payment?.booking_status === 'Approved' && payment.rental_total == null" class="privacy-note mt-4">
              No saved rental price is available. Ask the administrator before paying.
            </p>
            <div v-if="canPay" class="booking-actions">
              <v-btn color="primary" size="large" :disabled="loading" @click="proceedToPayment">
                Proceed to Payment
              </v-btn>
            </div>
          </section>
        </section>
      </div>
    </v-container>
  </v-main>
</template>

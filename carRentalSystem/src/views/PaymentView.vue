<script setup>
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { formatRate } from '../services/rentals'
import {
  getPaymentContext, takePaymentCredentials, canSubmitPayment,
  paymentDeadlineLabel, submitGcashPayment,
} from '../services/payments'

const credentials = takePaymentCredentials()
const reference = ref(credentials?.reference ?? '')
const passcode = ref(credentials?.passcode ?? '')
const context = ref(null)
const loading = ref(false)
const submitting = ref(false)
const contextError = ref('')
const paymentError = ref('')
const notice = ref('')
const amount = ref('')
const transactionReference = ref('')
const proof = ref(null)
const fileInput = ref(null)
const qrPath = import.meta.env.VITE_GCASH_QR_PATH || ''
const qrUnavailable = ref(false)
const canPay = computed(() => canSubmitPayment(context.value))

const unavailableReason = computed(() => {
  if (!context.value || canPay.value) return ''
  if (context.value.payment_status === 'Submitted') return 'Payment receipt submitted. Wait for the administrator to review it.'
  if (context.value.payment_status === 'Verified' || context.value.booking_status === 'Confirmed') return 'This booking has a verified downpayment.'
  if (context.value.booking_status === 'Expired') return 'The payment deadline has expired.'
  if (context.value.booking_status !== 'Approved') return 'Only approved bookings can submit payments.'
  if (context.value.rental_total == null) return 'This booking has no saved rental price. Ask the administrator before paying.'
  return 'This booking is not eligible for payment submission.'
})

function clearContext() {
  context.value = null
  contextError.value = ''
  paymentError.value = ''
  notice.value = ''
  amount.value = ''
  transactionReference.value = ''
  proof.value = null
  if (fileInput.value) fileInput.value.value = ''
}

async function loadContext({ clear = true } = {}) {
  if (loading.value) return
  if (clear) clearContext()
  if (!reference.value.trim() || !passcode.value.trim()) {
    contextError.value = 'Enter your booking reference and passcode.'
    return
  }
  loading.value = true
  contextError.value = ''
  try {
    const result = await getPaymentContext(reference.value, passcode.value)
    if (!result) {
      context.value = null
      contextError.value = 'Booking not found. Check your reference and passcode.'
    } else {
      context.value = result
    }
  } catch (error) {
    context.value = null
    contextError.value = error.message || 'Unable to check payment information.'
  } finally {
    loading.value = false
  }
}

function selectProof(event) {
  paymentError.value = ''
  proof.value = null
  const file = event.target.files?.[0]
  if (!file) return
  if (!['image/jpeg', 'image/png'].includes(file.type) || file.size === 0 || file.size > 5 * 1024 * 1024) {
    event.target.value = ''
    paymentError.value = 'Choose a JPG or PNG receipt no larger than 5 MB.'
    return
  }
  proof.value = file
}

async function submitPayment() {
  if (submitting.value || loading.value) return
  paymentError.value = ''
  notice.value = ''
  if (!canSubmitPayment(context.value)) {
    paymentError.value = 'This booking is no longer eligible for payment submission.'
    await loadContext({ clear: false })
    return
  }
  const amountText = String(amount.value).trim()
  const refText = transactionReference.value.trim().replace(/\s+/g, '')
  if (!/^\d{1,8}(\.\d{1,2})?$/.test(amountText) ||
      Number(amountText) <= 0 || Number(amountText) > Number(context.value.rental_total)) {
    paymentError.value = 'Enter a positive amount no greater than the rental total, with at most two decimal places.'
    return
  }
  if (!/^[A-Za-z0-9-]{3,100}$/.test(refText)) {
    paymentError.value = 'Enter a valid GCash transaction reference.'
    return
  }
  if (!proof.value) {
    paymentError.value = 'Choose a JPG or PNG payment receipt.'
    return
  }
  submitting.value = true
  try {
    await submitGcashPayment({
      reference: reference.value,
      passcode: passcode.value,
      amount: amountText,
      transactionReference: refText,
      proof: proof.value,
    })
    // Prevent a duplicate submission even if the status refresh fails.
    context.value = { ...context.value, payment_status: 'Submitted' }
    notice.value = 'Receipt submitted successfully. Your booking remains Approved until an administrator verifies the payment.'
    amount.value = ''
    transactionReference.value = ''
    proof.value = null
    if (fileInput.value) fileInput.value.value = ''
    await loadContext({ clear: false })
  } catch (error) {
    paymentError.value = error.message || 'Unable to submit payment. Check its status before retrying.'
    await loadContext({ clear: false })
  } finally {
    submitting.value = false
  }
}

onMounted(() => {
  if (reference.value && passcode.value) loadContext()
})
</script>

<template>
  <v-main class="booking-page">
    <v-container class="booking-container">
      <header class="booking-header">
        <RouterLink class="booking-brand" to="/" aria-label="BnB Car Rental System home">
          <span class="booking-brand-mark">B</span>
          <span>BnB Car Rental System</span>
        </RouterLink>
        <RouterLink class="booking-back-link" :to="{ name: 'track-booking' }">Back to booking tracking</RouterLink>
      </header>

      <div class="booking-content">
        <div class="booking-heading">
          <h1>GCash downpayment</h1>
          <p>Access your approved booking and submit your GCash payment receipt for manual review.</p>
        </div>
        <section class="booking-panel">
          <form class="booking-form" @submit.prevent="loadContext()">
            <v-text-field
              v-model="reference" label="Booking reference" placeholder="BNB-XXXXXXXXXXXXXXXX"
              variant="outlined" autocomplete="off" :disabled="loading || submitting"
              @update:model-value="clearContext"
            />
            <v-text-field
              v-model="passcode" label="Passcode" type="password" variant="outlined"
              autocomplete="off" :disabled="loading || submitting" @update:model-value="clearContext"
            />
            <v-btn class="booking-submit" color="primary" block type="submit" :loading="loading" :disabled="loading || submitting">
              Check payment details
            </v-btn>
          </form>

          <v-alert v-if="contextError" type="error" variant="tonal" class="mt-4" role="alert">
            {{ contextError }}
          </v-alert>
          <v-alert v-if="notice" type="success" variant="tonal" class="mt-4">
            {{ notice }}
          </v-alert>
          <v-alert v-if="paymentError" type="error" variant="tonal" class="mt-4" role="alert">
            {{ paymentError }}
          </v-alert>

          <template v-if="context">
            <section class="review-section mt-5">
              <h3>Booking and payment details</h3>
              <dl class="review-details">
                <div><dt>Reference</dt><dd>{{ context.booking_reference }}</dd></div>
                <div><dt>Vehicle</dt><dd>{{ context.vehicle_name }}</dd></div>
                <div><dt>Booking status</dt><dd>{{ context.booking_status }}</dd></div>
                <div><dt>Payment status</dt><dd><v-chip size="small" color="primary" variant="tonal">{{ context.payment_status || 'Not submitted' }}</v-chip></dd></div>
                <div><dt>Daily rate</dt><dd>{{ context.rental_rate == null ? '—' : formatRate(context.rental_rate) }}</dd></div>
                <div><dt>Rental total</dt><dd>{{ context.rental_total == null ? '—' : formatRate(context.rental_total) }}</dd></div>
                <div><dt>Deadline</dt><dd>{{ paymentDeadlineLabel(context.payment_deadline) }}</dd></div>
              </dl>
            </section>

            <v-alert v-if="unavailableReason" type="info" variant="tonal" class="mt-4">
              {{ unavailableReason }}
            </v-alert>

            <template v-if="canPay">
              <section class="payment-instructions mt-5">
                <h2>Pay with GCash</h2>
                <v-alert type="warning" variant="tonal" class="mb-4">
                  Test version — do not transfer real money or upload actual payment receipts.
                  The business must confirm its receiving account, downpayment amount, and receipt retention policy before launch.
                </v-alert>
                <div v-if="qrPath && !qrUnavailable" class="qr-card">
                  <img :src="qrPath" alt="Business-provided GCash QR code" @error="qrUnavailable = true" />
                </div>
                <div v-else class="qr-placeholder">Business GCash QR code not configured</div>
                <ol class="payment-steps">
                  <li>For the live system, pay the confirmed amount using the business-approved GCash QR.</li>
                  <li>Save the GCash transaction reference and receipt image.</li>
                  <li>For this test, use a fictional amount, reference, and sample image below.</li>
                </ol>
              </section>

              <form class="booking-form payment-form" @submit.prevent="submitPayment">
                <h2>Submit payment proof</h2>
                <v-text-field
                  v-model="amount" label="Amount paid (₱)" type="number" variant="outlined"
                  min="0.01" step="0.01" :max="context.rental_total" required :disabled="submitting || loading"
                />
                <v-text-field
                  v-model="transactionReference" label="GCash transaction reference" variant="outlined"
                  autocomplete="off" required :disabled="submitting || loading"
                />
                <div class="license-field booking-field-full">
                  <label for="payment-proof">Payment receipt image</label>
                  <input
                    id="payment-proof" ref="fileInput" class="license-input" type="file"
                    accept="image/jpeg,image/png" required :disabled="submitting || loading"
                    @change="selectProof"
                  />
                  <p class="license-help">JPG or PNG only, maximum 5 MB. Use a sample receipt.</p>
                  <p v-if="proof" class="selected-file">{{ proof.name }}</p>
                </div>
                <v-btn
                  class="booking-submit" type="submit" color="primary" block
                  :loading="submitting" :disabled="submitting || loading"
                >
                  Submit GCash receipt
                </v-btn>
              </form>
            </template>
          </template>
        </section>
      </div>
    </v-container>
  </v-main>
</template>

<style scoped>
.payment-instructions, .payment-form {
  border-top: 1px solid var(--color-border);
  padding-top: 20px;
  margin-top: 20px;
}

.qr-placeholder, .qr-card {
  border: 1px dashed var(--color-border);
  border-radius: 10px;
  padding: 20px;
  text-align: center;
  color: var(--color-muted);
}

.qr-card img {
  display: block;
  max-width: 240px;
  width: 100%;
  margin: auto;
}

.payment-steps {
  margin: 18px 0 0;
  padding-left: 24px;
  font-size: .9rem;
  color: var(--color-muted);
  line-height: 1.8;
}
</style>

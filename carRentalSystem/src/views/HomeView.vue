<script setup>
import { ref, computed, onMounted } from 'vue'
import { supabase } from '../supabase'
import BookingDialog from '../components/BookingDialog.vue'

const vehicles = ref([])
const pickupDate = ref('')
const returnDate = ref('')
const loading = ref(false)
const errorMessage = ref('')
const lastSearch = ref(null)

const bookingDialog = ref(false)
const selectedVehicle = ref(null)
const bookingDates = ref(null)

const canBook = computed(() =>
  lastSearch.value !== null &&
  lastSearch.value.pickup === pickupDate.value &&
  lastSearch.value.return === returnDate.value &&
  !loading.value
)

async function loadVehicles() {
  loading.value = true
  errorMessage.value = ''
  lastSearch.value = null

  const { data, error } = await supabase
    .from('vehicles')
    .select('vehicle_id, name, vehicle_type, rental_rate, description')
    .eq('is_active', true)

  if (error) {
    errorMessage.value = error.message
  } else {
    vehicles.value = data
  }

  loading.value = false
}

async function checkAvailability() {
  errorMessage.value = ''
  lastSearch.value = null

  if (!pickupDate.value || !returnDate.value) {
    errorMessage.value = 'Please select both dates.'
    return
  }

  if (returnDate.value <= pickupDate.value) {
    errorMessage.value = 'Return date must be after pickup date.'
    return
  }

  const pickup = pickupDate.value
  const returnDay = returnDate.value

  loading.value = true

  const { data, error } = await supabase.rpc(
    'get_available_vehicles',
    {
      p_start_date: pickup,
      p_end_date: returnDay
    }
  )

  if (error) {
    errorMessage.value = error.message
  } else {
    vehicles.value = data
    lastSearch.value = { pickup, return: returnDay }
  }

  loading.value = false
}

function resetSearch() {
  pickupDate.value = ''
  returnDate.value = ''
  loadVehicles()
}

function requestBooking(vehicle) {
  if (!canBook.value) return

  selectedVehicle.value = vehicle
  bookingDates.value = { ...lastSearch.value }
  bookingDialog.value = true
}

onMounted(loadVehicles)
</script>

<template>
  <v-container class="py-10">
    <div class="text-center mb-10">
      <h1>BnB Car Rental System</h1>
      <p>Find your next ride with ease.</p>
    </div>

    <v-card class="pa-5 mb-8">
      <h2 class="mb-4">Find Available Vehicles</h2>

      <v-row>
        <v-col cols="12" md="6">
          <v-text-field
            v-model="pickupDate"
            label="Pickup Date"
            type="date"
          />
        </v-col>

        <v-col cols="12" md="6">
          <v-text-field
            v-model="returnDate"
            label="Return Date"
            type="date"
          />
        </v-col>
      </v-row>

      <v-btn
        color="primary"
        :loading="loading"
        @click="checkAvailability"
      >
        Check Availability
      </v-btn>

      <v-btn
        variant="text"
        class="ml-2"
        :disabled="loading"
        @click="resetSearch"
      >
        Reset
      </v-btn>
    </v-card>

    <h2 class="mb-5">
      {{ canBook ? 'Available Vehicles' : 'Our Vehicles' }}
    </h2>

    <v-progress-linear v-if="loading" indeterminate />

    <v-alert v-else-if="errorMessage" type="error">
      {{ errorMessage }}
    </v-alert>

    <p v-else-if="vehicles.length === 0">
      No vehicles found.
    </p>

    <v-row v-else>
      <v-col
        v-for="vehicle in vehicles"
        :key="vehicle.vehicle_id"
        cols="12"
        sm="6"
        md="4"
      >
        <v-card class="pa-4">
          <v-card-title>
            {{ vehicle.name }}
          </v-card-title>

          <v-card-subtitle>
            {{ vehicle.vehicle_type }}
          </v-card-subtitle>

          <v-card-text>
            <p>{{ vehicle.description }}</p>

            <h3 class="mt-4">
              ₱{{ Number(vehicle.rental_rate).toLocaleString() }}
            </h3>
          </v-card-text>

          <v-card-actions>
            <v-btn
              color="primary"
              variant="flat"
              block
              :disabled="!canBook"
              @click="requestBooking(vehicle)"
            >
              Request Booking
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>

    <BookingDialog
      v-if="selectedVehicle && bookingDates"
      v-model="bookingDialog"
      :vehicle="selectedVehicle"
      :pickup-date="bookingDates.pickup"
      :return-date="bookingDates.return"
    />
  </v-container>
</template>

<script setup>
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { demoBookings, demoVehicles } from '../data/demoRentalData'

const sections = [
  { id: 'bookings', label: 'Booking requests' },
  { id: 'fleet', label: 'Vehicles & pricing' },
]

const vehicleTypes = ['Compact', 'Sedan', 'SUV', 'Van', 'Electric']
const activeSection = ref('bookings')
const vehicles = ref(demoVehicles.map((vehicle) => ({ ...vehicle })))
const bookings = ref(demoBookings.map((booking) => ({ ...booking })))

const pendingBookings = computed(
  () => bookings.value.filter((booking) => booking.status === 'Pending').length,
)
const addVehicleDialog = ref(false)
const priceDialog = ref(false)
const newVehicle = ref({ make: '', model: '', type: 'Compact', dailyRate: null })
const selectedVehicle = ref(null)
const updatedRate = ref(null)
const formMessage = ref('')

function approveBooking(bookingId) {
  const booking = bookings.value.find((item) => item.id === bookingId)

  if (booking) {
    booking.status = 'Approved'
  }
}

function openAddVehicleDialog() {
  formMessage.value = ''
  addVehicleDialog.value = true
}

function addVehicle() {
  const { make, model, type, dailyRate } = newVehicle.value

  if (!make.trim() || !model.trim() || !Number.isFinite(dailyRate) || dailyRate <= 0) {
    formMessage.value = 'Enter a make, model, and daily rate greater than zero.'
    return
  }

  vehicles.value.push({
    id: Date.now(),
    make: make.trim(),
    model: model.trim(),
    type,
    dailyRate,
  })
  newVehicle.value = { make: '', model: '', type: 'Compact', dailyRate: null }
  formMessage.value = ''
  addVehicleDialog.value = false
}

function openPriceDialog(vehicle) {
  selectedVehicle.value = vehicle
  updatedRate.value = vehicle.dailyRate
  formMessage.value = ''
  priceDialog.value = true
}

function savePrice() {
  if (!selectedVehicle.value || !Number.isFinite(updatedRate.value) || updatedRate.value <= 0) {
    formMessage.value = 'Enter a daily rate greater than zero.'
    return
  }

  selectedVehicle.value.dailyRate = updatedRate.value
  formMessage.value = ''
  priceDialog.value = false
}
</script>

<template>
  <v-main class="admin-page">
    <v-container class="admin-container">
      <header class="admin-topbar">
        <RouterLink class="admin-brand" to="/">
          <span class="admin-brand-mark">D</span>
          <span>DRIVEWAY <span class="admin-brand-suffix">ADMIN</span></span>
        </RouterLink>
        <RouterLink class="admin-topbar-link" to="/">Back to website</RouterLink>
      </header>

      <main class="dashboard">
        <div class="dashboard-heading">
          <div>
            <p class="admin-eyebrow">ADMINISTRATION</p>
            <h1>Manage operations</h1>
            <p class="dashboard-description">
              Review bookings, vehicles, and daily rates.
            </p>
          </div>
          <span class="demo-badge">DEMO MODE</span>
        </div>

        <p class="demo-notice" role="note">
          Demo data only. Changes reset on refresh until connected to a backend.
        </p>

        <nav class="section-nav" aria-label="Admin sections">
          <button
            v-for="section in sections"
            :key="section.id"
            :aria-pressed="activeSection === section.id"
            :class="{ 'section-link-active': activeSection === section.id }"
            class="section-link"
            type="button"
            @click="activeSection = section.id"
          >
            {{ section.label }}
            <span v-if="section.id === 'bookings'" class="pending-tab-count">
              {{ pendingBookings }}
            </span>
          </button>
        </nav>

        <section v-if="activeSection === 'bookings'" class="admin-panel">
          <div class="panel-heading">
            <div>
              <h2>Booking requests</h2>
              <p>Approve customer requests to confirm a booking.</p>
            </div>
            <span class="pending-count">{{ pendingBookings }} awaiting review</span>
          </div>

          <div class="table-wrap">
            <table class="admin-table">
              <thead>
                <tr>
                  <th>Request</th>
                  <th>Customer</th>
                  <th>Vehicle</th>
                  <th>Dates</th>
                  <th>Status</th>
                  <th><span class="admin-visually-hidden">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="booking in bookings" :key="booking.id">
                  <td>{{ booking.id }}</td>
                  <td>{{ booking.customer }}</td>
                  <td>{{ booking.vehicle }}</td>
                  <td>{{ booking.dates }}</td>
                  <td>
                    <span
                      :class="
                        booking.status === 'Approved'
                          ? 'status-pill status-approved'
                          : 'status-pill status-pending'
                      "
                    >
                      {{ booking.status }}
                    </span>
                  </td>
                  <td>
                    <v-btn
                      v-if="booking.status === 'Pending'"
                      color="primary"
                      size="small"
                      variant="text"
                      @click="approveBooking(booking.id)"
                    >
                      Approve
                    </v-btn>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section v-else class="admin-panel">
          <div class="panel-heading">
            <div>
              <h2>Vehicles & pricing</h2>
              <p>Add vehicles and maintain daily rates.</p>
            </div>
            <v-btn color="primary" @click="openAddVehicleDialog">Add vehicle</v-btn>
          </div>

          <div class="table-wrap">
            <table class="admin-table">
              <thead>
                <tr>
                  <th>Vehicle</th>
                  <th>Type</th>
                  <th>Daily rate</th>
                  <th><span class="admin-visually-hidden">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="vehicle in vehicles" :key="vehicle.id">
                  <td>{{ vehicle.make }} {{ vehicle.model }}</td>
                  <td>{{ vehicle.type }}</td>
                  <td>${{ vehicle.dailyRate }} / day</td>
                  <td>
                    <v-btn
                      color="primary"
                      size="small"
                      variant="text"
                      @click="openPriceDialog(vehicle)"
                    >
                      Edit price
                    </v-btn>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </v-container>

    <v-dialog v-model="addVehicleDialog" max-width="480">
      <v-card class="admin-dialog">
        <v-card-title>Add a vehicle</v-card-title>
        <v-card-text>
          <form id="add-vehicle-form" class="dialog-form" @submit.prevent="addVehicle">
            <v-text-field v-model="newVehicle.make" label="Make" required variant="outlined" />
            <v-text-field v-model="newVehicle.model" label="Model" required variant="outlined" />
            <v-select
              v-model="newVehicle.type"
              :items="vehicleTypes"
              label="Vehicle type"
              variant="outlined"
            />
            <v-text-field
              v-model.number="newVehicle.dailyRate"
              label="Daily rate ($)"
              min="1"
              required
              type="number"
              variant="outlined"
            />
            <p v-if="formMessage" class="form-message" role="alert">{{ formMessage }}</p>
          </form>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="addVehicleDialog = false">Cancel</v-btn>
          <v-btn color="primary" form="add-vehicle-form" type="submit">Add vehicle</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-dialog v-model="priceDialog" max-width="420">
      <v-card class="admin-dialog">
        <v-card-title>Edit daily rate</v-card-title>
        <v-card-text>
          <p v-if="selectedVehicle" class="dialog-description">
            {{ selectedVehicle.make }} {{ selectedVehicle.model }}
          </p>
          <form id="edit-price-form" @submit.prevent="savePrice">
            <v-text-field
              v-model.number="updatedRate"
              label="Daily rate ($)"
              min="1"
              required
              type="number"
              variant="outlined"
            />
            <p v-if="formMessage" class="form-message" role="alert">{{ formMessage }}</p>
          </form>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="priceDialog = false">Cancel</v-btn>
          <v-btn color="primary" form="edit-price-form" type="submit">Save price</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-main>
</template>

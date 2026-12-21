<script setup>
import { ref, onMounted } from 'vue'
import { supabase } from '../supabase'

const vehicles = ref([])
const loading = ref(true)
const errorMessage = ref('')

async function loadVehicles() {
  const { data, error } = await supabase
    .from('vehicles')
    .select('*')
    .eq('is_active', true)

  if (error) {
    errorMessage.value = error.message
  } else {
    vehicles.value = data
  }

  loading.value = false
}

onMounted(loadVehicles)
</script>

<template>
  <v-container class="py-10">
    <div class="text-center mb-10">
      <h1>BnB Car Rental System</h1>
      <p>Find your next ride with ease.</p>
    </div>

    <h2 class="mb-5">Our Vehicles</h2>

    <v-progress-linear v-if="loading" indeterminate />

    <v-alert v-else-if="errorMessage" type="error">
      {{ errorMessage }}
    </v-alert>

    <p v-else-if="vehicles.length === 0">No vehicles found.</p>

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
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

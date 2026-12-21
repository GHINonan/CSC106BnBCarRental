<script setup>
import { RouterLink } from 'vue-router'
import { onMounted, ref } from 'vue'
import { listVehicles, formatRate } from '../services/rentals'

const vehicles = ref([])
const loading = ref(true)
const error = ref('')

async function loadVehicles() {
  loading.value = true
  error.value = ''
  try {
    vehicles.value = await listVehicles()
  } catch (err) {
    error.value = err.message || 'Unable to load vehicles.'
  } finally {
    loading.value = false
  }
}

onMounted(loadVehicles)
</script>

<template>
  <v-main class="landing-page">
    <v-container class="landing-container">
      <header class="topbar">
        <RouterLink class="brand" to="/" aria-label="BnB Car Rental System home">
          <span class="brand-mark">B</span>
          <span>BnB Car Rental System</span>
        </RouterLink>
        <span class="topbar-note">A better way to get there</span>
      </header>

      <main class="hero">
        <section class="hero-copy">
          <p class="eyebrow">YOUR NEXT DRIVE STARTS HERE</p>
          <h1>Find the right car for <span>every journey.</span></h1>
          <p class="intro">
            Easy bookings, flexible options, and a car that fits your plans.
            Your next trip is closer than you think.
          </p>

          <div class="actions">
            <v-btn
              class="action-button"
              color="primary"
              size="large"
              :to="{ name: 'book-rental' }"
              variant="flat"
            >
              Book a Rental
            </v-btn>
            <v-btn
              class="action-button"
              color="primary"
              size="large"
              variant="outlined"
              :to="{ name: 'track-booking' }"
            >
              Check Bookings
            </v-btn>
          </div>

          <p class="trust-note">Simple to book. Easy to enjoy.</p>
        </section>

        <section class="vehicle-card" aria-label="Featured rental car">
          <div class="card-glow"></div>
          <div class="card-topline">
            <span class="availability"><span></span> READY WHEN YOU ARE</span>
            <span class="card-index">01 / 01</span>
          </div>

          <div class="vehicle-info">
            <p>MADE FOR THE EVERYDAY</p>
            <h2>Your next ride.</h2>
          </div>

          <div class="car-art" aria-hidden="true">
            <div class="car-shadow"></div>
            <div class="car-roof"></div>
            <div class="car-body">
              <div class="car-window"></div>
              <div class="car-light"></div>
            </div>
            <div class="wheel wheel-left"></div>
            <div class="wheel wheel-right"></div>
          </div>

          <div class="card-footer">
            <span>COMFORTABLE</span>
            <span>RELIABLE</span>
            <span>READY TO GO</span>
          </div>
        </section>
      </main>

      <section class="fleet-section" aria-labelledby="fleet-heading">
        <h2 id="fleet-heading">Our vehicles</h2>
        <p class="fleet-note">Select rental dates to check actual availability.</p>
        <v-progress-linear v-if="loading" indeterminate color="primary" />
        <v-alert v-else-if="error" type="error" variant="tonal">
          {{ error }}
          <v-btn variant="text" size="small" @click="loadVehicles">Retry</v-btn>
        </v-alert>
        <p v-else-if="!vehicles.length">No active vehicles found.</p>
        <div v-else class="fleet-grid">
          <v-card v-for="vehicle in vehicles" :key="vehicle.id" class="fleet-card" flat>
            <v-card-title>{{ vehicle.name }}</v-card-title>
            <v-card-subtitle>{{ vehicle.type }}</v-card-subtitle>
            <v-card-text>
              <p>{{ vehicle.description }}</p>
              <strong class="fleet-rate">{{ formatRate(vehicle.dailyRate) }} / day</strong>
            </v-card-text>
            <v-card-actions>
              <v-btn color="primary" :to="{ name: 'book-rental' }">Check availability</v-btn>
            </v-card-actions>
          </v-card>
        </div>
      </section>
    </v-container>
  </v-main>
</template>

<style scoped>
.landing-page {
  min-height: 100vh;
  background:
    radial-gradient(ellipse at 82% 18%, rgba(108, 92, 231, 0.08), transparent 35%),
    var(--color-background);
  color: var(--color-text);
}

.landing-container {
  max-width: 1180px;
  padding: 28px 32px 64px;
}

.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 48px;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  color: var(--color-text);
  font-size: 0.82rem;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-decoration: none;
}

.brand-mark {
  display: grid;
  width: 34px;
  height: 34px;
  place-items: center;
  border-radius: 11px;
  background: var(--color-primary);
  color: white;
  font-size: 1rem;
  letter-spacing: 0;
}

.topbar-note {
  color: var(--color-muted);
  font-size: 0.85rem;
}

.hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(360px, 0.92fr);
  align-items: center;
  gap: clamp(40px, 8vw, 104px);
  min-height: min(720px, calc(100vh - 100px));
  padding: 48px 0 72px;
}

.hero-copy {
  max-width: 520px;
}

.eyebrow,
.vehicle-info p {
  margin: 0;
  color: var(--color-primary);
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.16em;
}

h1 {
  margin: 20px 0 18px;
  font-size: clamp(2.8rem, 5.2vw, 4.65rem);
  font-weight: 750;
  letter-spacing: -0.065em;
  line-height: 1.04;
}

h1 span {
  color: var(--color-primary);
}

.intro {
  max-width: 430px;
  margin: 0;
  color: var(--color-muted);
  font-size: 1.05rem;
  line-height: 1.8;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 32px;
}

.action-button {
  min-height: 50px;
  padding-inline: 22px;
  font-weight: 700;
  letter-spacing: 0;
  text-transform: none;
}

.trust-note {
  margin: 24px 0 0;
  color: var(--color-muted);
  font-size: 0.82rem;
}

.vehicle-card {
  position: relative;
  display: flex;
  min-height: 460px;
  flex-direction: column;
  justify-content: space-between;
  overflow: hidden;
  padding: 26px;
  border-radius: 28px;
  background: linear-gradient(
    145deg,
    var(--color-card-start) 0%,
    var(--color-card-mid) 58%,
    var(--color-primary) 100%
  );
  box-shadow: 0 28px 70px rgba(55, 48, 113, 0.2);
  color: white;
}

.card-glow {
  position: absolute;
  top: 50px;
  right: -70px;
  width: 300px;
  height: 300px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 50%;
  box-shadow:
    0 0 0 34px rgba(255, 255, 255, 0.035),
    0 0 0 70px rgba(255, 255, 255, 0.025);
}

.card-topline,
.card-footer {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.availability,
.card-index,
.card-footer {
  color: #fff;
  font-size: 0.65rem;
  font-weight: 700;
  letter-spacing: 0.12em;
}

.availability {
  display: flex;
  align-items: center;
  gap: 8px;
}

.availability span {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #91e6bd;
  box-shadow: 0 0 12px rgba(145, 230, 189, 0.75);
}

.vehicle-info {
  position: relative;
  z-index: 1;
  margin-top: auto;
  padding-top: 48px;
}

.vehicle-info p {
  color: #fff;
  font-size: 0.63rem;
}

.vehicle-info h2 {
  margin: 7px 0 0;
  font-size: 1.8rem;
  font-weight: 650;
  letter-spacing: -0.04em;
}

.car-art {
  position: relative;
  height: 180px;
  margin: 4px -8px 18px;
}

.car-shadow {
  position: absolute;
  right: 4%;
  bottom: 17px;
  left: 4%;
  height: 20px;
  border-radius: 50%;
  background: rgba(16, 15, 36, 0.36);
  filter: blur(8px);
}

.car-body {
  position: absolute;
  right: 4%;
  bottom: 38px;
  left: 4%;
  height: 76px;
  border: 1px solid rgba(255, 255, 255, 0.85);
  border-radius: 48% 28% 22% 24% / 38% 38% 25% 28%;
  background: linear-gradient(160deg, #f8f8ff, #c8c8e9);
  box-shadow: inset 0 -12px 20px rgba(74, 69, 135, 0.16);
}

.car-roof {
  position: absolute;
  z-index: 1;
  right: 22%;
  bottom: 100px;
  width: 46%;
  height: 54px;
  border: 1px solid rgba(255, 255, 255, 0.72);
  border-bottom: 0;
  border-radius: 70% 55% 0 0;
  background: linear-gradient(145deg, #dedff7, #aaaedb);
  transform: skewX(-12deg);
}

.car-window {
  position: absolute;
  top: 8px;
  right: 17%;
  left: 20%;
  height: 27px;
  border-radius: 60% 48% 10% 12%;
  background: linear-gradient(135deg, #7d82ae, #414362);
}

.car-light {
  position: absolute;
  top: 27px;
  right: 2px;
  width: 18px;
  height: 10px;
  border-radius: 8px 3px 3px 8px;
  background: #fff1bb;
  box-shadow: 0 0 12px rgba(255, 241, 187, 0.6);
}

.wheel {
  position: absolute;
  z-index: 2;
  bottom: 22px;
  width: 48px;
  height: 48px;
  border: 8px solid #25253b;
  border-radius: 50%;
  background: #a7a9c5;
  box-shadow: inset 0 0 0 3px #626480;
}

.wheel-left {
  left: 20%;
}

.wheel-right {
  right: 20%;
}

.card-footer {
  border-top: 1px solid rgba(255, 255, 255, 0.16);
  padding-top: 16px;
  font-size: 0.57rem;
}

.fleet-section {
  padding: 20px 0 48px;
}

.fleet-section h2 {
  font-size: 1.6rem;
  margin-bottom: 8px;
}

.fleet-note {
  color: var(--color-muted);
  margin-bottom: 24px;
}

.fleet-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr));
  gap: 18px;
}

.fleet-card {
  border: 1px solid var(--color-border);
  border-radius: 18px;
}

.fleet-rate {
  display: block;
  margin-top: 16px;
  color: var(--color-primary);
}

@media (max-width: 760px) {
  .landing-container {
    padding: 18px 22px 40px;
  }

  .topbar-note {
    font-size: 0.75rem;
  }

  .hero {
    grid-template-columns: 1fr;
    gap: 44px;
    min-height: auto;
    padding: 74px 0 24px;
  }

  .vehicle-card {
    min-height: 400px;
    border-radius: 22px;
  }

  .car-art {
    height: 150px;
  }
}

@media (max-width: 420px) {
  .landing-container {
    padding-inline: 18px;
  }

  .topbar-note {
    max-width: 120px;
    text-align: right;
  }

  .actions {
    flex-direction: column;
  }

  .action-button {
    width: 100%;
  }

  .vehicle-card {
    min-height: 360px;
    padding: 21px;
  }

  .card-footer {
    font-size: 0.5rem;
  }
}
</style>

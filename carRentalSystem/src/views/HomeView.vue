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
    error.value = err?.message || 'Unable to load vehicles.'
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
          <span class="brand-mark" aria-hidden="true">B</span>
          <span>BnB Car Rental System</span>
        </RouterLink>
        <nav class="primary-nav" aria-label="Main navigation">
          <a class="nav-link" href="#fleet-heading">Vehicles</a>
          <RouterLink class="nav-link" :to="{ name: 'track-booking' }">Track booking</RouterLink>
          <v-btn class="nav-book" color="primary" variant="flat" :to="{ name: 'book-rental' }">
            Book a rental
          </v-btn>
        </nav>
      </header>

      <section class="hero" aria-labelledby="hero-heading">
        <div class="hero-copy">
          <h1 id="hero-heading">Find the right car for <span>every journey.</span></h1>
          <p class="intro">
            Choose your rental dates, find a car that fits your plans, and submit your booking online.
          </p>
          <div class="actions">
            <v-btn class="action-button" color="primary" size="large" variant="flat"
              :to="{ name: 'book-rental' }">
              Book a rental
            </v-btn>
            <v-btn class="action-button" color="primary" size="large" variant="outlined"
              :to="{ name: 'track-booking' }">
              Track my booking
            </v-btn>
          </div>
          <p class="trust-note">Already booked? Keep your booking reference and passcode handy.</p>
        </div>

        <div class="vehicle-card">
          <div class="card-glow"></div>
          <div class="vehicle-info">
            <p class="vehicle-card-title">Your next ride.</p>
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
        </div>
      </section>

      <section class="fleet-section" aria-labelledby="fleet-heading">
        <div class="section-heading">
          <div>
            <h2 id="fleet-heading">Our vehicles</h2>
            <p class="fleet-note">Browse the fleet, then select your dates to check availability.</p>
          </div>
          <v-btn color="primary" variant="text" :to="{ name: 'book-rental' }">
            Check rental dates
          </v-btn>
        </div>
        <div v-if="loading" class="loading-grid" role="status" aria-live="polite">
          <p class="visually-hidden">Loading vehicles…</p>
          <div v-for="n in 3" :key="n" class="vehicle-placeholder">
            <v-skeleton-loader type="heading, paragraph, button" />
          </div>
        </div>
        <v-alert v-else-if="error" type="error" variant="tonal" role="alert">
          Unable to load vehicles. Please try again.
          <v-btn class="ml-2" variant="text" size="small" @click="loadVehicles">Retry</v-btn>
        </v-alert>
        <div v-else-if="!vehicles.length" class="empty-state">
          <h3>No active vehicles found</h3>
          <p>Please check again later.</p>
          <v-btn color="primary" variant="outlined" @click="loadVehicles">Refresh vehicles</v-btn>
        </div>
        <div v-else class="fleet-grid">
          <article v-for="vehicle in vehicles" :key="vehicle.id" class="fleet-card">
            <div class="fleet-card-body">
              <span v-if="vehicle.type" class="vehicle-type">{{ vehicle.type }}</span>
              <h3>{{ vehicle.name }}</h3>
              <p v-if="vehicle.description" class="vehicle-description">{{ vehicle.description }}</p>
              <p v-else class="vehicle-description">Check rental dates for availability.</p>
            </div>
            <div class="fleet-card-bottom">
              <p class="fleet-rate">{{ formatRate(vehicle.dailyRate) }} <span>/ day</span></p>
              <v-btn color="primary" variant="outlined" block :to="{ name: 'book-rental' }"
                :aria-label="'Check rental dates for ' + vehicle.name">
                Check availability
              </v-btn>
            </div>
          </article>
        </div>
      </section>

      <section class="how-section" aria-labelledby="how-heading">
        <h2 id="how-heading">How renting works</h2>
        <ol class="how-grid">
          <li>
            <h3>1. Request your rental</h3>
            <p>Choose your dates and vehicle, submit your details, and save your booking credentials.</p>
          </li>
          <li>
            <h3>2. Verify your license</h3>
            <p>Use booking tracking to submit your license for administrator review before approval.</p>
          </li>
          <li>
            <h3>3. Confirm your booking</h3>
            <p>Once approved, submit your GCash downpayment proof within the payment deadline. Wait for manual verification.</p>
          </li>
        </ol>
      </section>

      <footer class="site-footer">
        <span class="footer-brand">BnB Car Rental System</span>
        <nav aria-label="Footer navigation">
          <RouterLink class="nav-link" :to="{ name: 'track-booking' }">Track booking</RouterLink>
          <RouterLink class="nav-link" :to="{ name: 'admin-login' }">Admin login</RouterLink>
        </nav>
      </footer>
    </v-container>
  </v-main>
</template>

<style scoped>
.landing-page {
  min-height: 100vh;
  background: radial-gradient(ellipse at 82% 12%, rgba(108, 92, 231, 0.09), transparent 36%), var(--color-background);
  color: var(--color-text);
}
.landing-container {
  width: 100%;
  max-width: 1180px;
  padding: 24px 32px 0;
}
.topbar {
  display: flex;
  min-height: 64px;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px 24px;
  border-bottom: 1px solid var(--color-border);
  padding-bottom: 16px;
}
.brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  color: var(--color-text);
  font-size: 0.92rem;
  font-weight: 800;
  letter-spacing: -0.02em;
  text-decoration: none;
}
.brand-mark {
  display: grid;
  flex: 0 0 38px;
  width: 38px;
  height: 38px;
  place-items: center;
  border-radius: 11px;
  background: var(--color-primary);
  color: white;
  font-size: 1.1rem;
  letter-spacing: 0;
}
.primary-nav,
.site-footer nav {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px 20px;
}
.nav-link {
  color: var(--color-muted);
  text-decoration: none;
  font-size: 0.9rem;
  font-weight: 650;
  line-height: 1.5;
}
.nav-link:hover {
  color: var(--color-primary);
  text-decoration: underline;
  text-underline-offset: 4px;
}
.nav-link:focus-visible,
.brand:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 5px;
  border-radius: 2px;
}
.nav-book,
.action-button,
.fleet-card :deep(.v-btn),
.section-heading :deep(.v-btn) {
  border-radius: 10px;
  font-weight: 700;
  letter-spacing: 0;
  text-transform: none;
}
.hero {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
  align-items: center;
  gap: clamp(28px, 5vw, 70px);
  min-height: 0;
  padding: clamp(48px, 7vw, 92px) 0 clamp(48px, 6vw, 76px);
}
.hero-copy {
  min-width: 0;
  max-width: 540px;
}
h1 {
  margin: 0 0 22px;
  font-size: clamp(2.6rem, 5vw, 4.5rem);
  font-weight: 750;
  letter-spacing: -0.06em;
  line-height: 1.07;
}
h1 span { color: var(--color-primary); }
.intro {
  max-width: 460px;
  margin: 0;
  color: var(--color-muted);
  font-size: clamp(1rem, 1.7vw, 1.1rem);
  line-height: 1.75;
}
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 28px;
}
.action-button { min-height: 48px; padding-inline: 20px; }
.trust-note {
  margin: 20px 0 0;
  color: var(--color-muted);
  font-size: 0.86rem;
  line-height: 1.6;
}
.vehicle-card {
  position: relative;
  display: flex;
  min-height: 370px;
  flex-direction: column;
  justify-content: center;
  overflow: hidden;
  isolation: isolate;
  padding: 32px;
  border-radius: 26px;
  background: linear-gradient(145deg, var(--color-card-start), var(--color-card-mid) 58%, var(--color-primary));
  box-shadow: 0 22px 52px rgba(55, 48, 113, 0.18);
  color: white;
}
.card-glow {
  position: absolute;
  z-index: -1;
  top: 40px;
  right: -70px;
  width: 300px;
  height: 300px;
  border: 1px solid rgba(255,255,255,0.12);
  border-radius: 50%;
  box-shadow: 0 0 0 34px rgba(255,255,255,0.035), 0 0 0 70px rgba(255,255,255,0.025);
}
.vehicle-info { position: relative; z-index: 1; }
.vehicle-card-title {
  margin: 0 0 12px;
  font-size: clamp(1.6rem, 3vw, 2.2rem);
  font-weight: 650;
  letter-spacing: -0.045em;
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


.fleet-section { padding: 0 0 52px; }
.section-heading {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 24px;
}
.section-heading h2,
.how-section > h2 {
  font-size: clamp(1.5rem, 3vw, 2rem);
  line-height: 1.2;
  font-weight: 750;
  letter-spacing: -0.035em;
}
.fleet-note {
  margin-top: 8px;
  color: var(--color-muted);
  line-height: 1.6;
  font-size: 0.95rem;
}
.fleet-grid,
.loading-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
  align-items: stretch;
}
.fleet-card,
.vehicle-placeholder,
.empty-state {
  min-width: 0;
  border: 1px solid var(--color-border);
  border-radius: 16px;
  background: var(--color-surface);
  overflow: hidden;
}
.fleet-card {
  display: flex;
  flex-direction: column;
  padding: 24px;
  box-shadow: 0 4px 16px rgba(41,39,72,0.04);
  transition: box-shadow 160ms ease, border-color 160ms ease;
}
.fleet-card:hover { border-color: var(--color-primary); box-shadow: 0 6px 22px rgba(41,39,72,0.09); }
.fleet-card-body { flex: 1; min-width: 0; }
.vehicle-type {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 6px;
  background: var(--color-primary-soft);
  color: var(--color-primary);
  font-size: 0.8rem;
  line-height: 1.4;
  font-weight: 700;
  overflow-wrap: anywhere;
}
.fleet-card h3 {
  margin: 12px 0 8px;
  font-size: 1.25rem;
  letter-spacing: -0.025em;
  line-height: 1.3;
  overflow-wrap: anywhere;
}
.vehicle-description {
  color: var(--color-muted);
  font-size: 0.92rem;
  line-height: 1.65;
  overflow-wrap: anywhere;
}
.fleet-card-bottom {
  border-top: 1px solid var(--color-border);
  margin-top: 24px;
  padding-top: 16px;
}
.fleet-rate {
  margin: 0 0 16px;
  color: var(--color-text);
  font-size: 1.35rem;
  font-weight: 750;
  line-height: 1.4;
  overflow-wrap: anywhere;
}
.fleet-rate span { color: var(--color-muted); font-size: 0.85rem; font-weight: 500; }
.fleet-card :deep(.v-btn) { min-height: 42px; }
.empty-state { text-align: center; padding: 36px 20px; }
.empty-state p { color: var(--color-muted); margin: 10px 0 18px; }
.how-section { padding: 32px 0 48px; border-top: 1px solid var(--color-border); }
.how-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 24px 36px;
  padding: 0;
  margin: 22px 0 0;
  list-style: none;
}
.how-grid h3 { font-size: 1rem; font-weight: 750; line-height: 1.45; }
.how-grid p { margin: 7px 0 0; color: var(--color-muted); font-size: 0.92rem; line-height: 1.65; }
.site-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px 24px;
  padding: 24px 0 32px;
  border-top: 1px solid var(--color-border);
}
.footer-brand { color: var(--color-text); font-size: 0.86rem; font-weight: 750; }
.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
@media (max-width: 960px) {
  .fleet-grid, .loading-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .vehicle-card { min-height: 340px; padding: 24px; }
}
@media (max-width: 760px) {
  .landing-container { padding: 18px 22px 0; }
  .topbar { align-items: flex-start; }
  .primary-nav { width: 100%; gap: 10px 16px; }
  .primary-nav .nav-book { margin-left: auto; }
  .hero { grid-template-columns: 1fr; gap: 28px; padding: 48px 0; }
  .hero-copy { max-width: 100%; }
  .vehicle-card { min-height: 295px; border-radius: 20px; }
  .car-art { height: 164px; max-width: 440px; width: 100%; align-self: center; }
  .fleet-section { padding-bottom: 36px; }
  .how-section { padding: 28px 0 36px; }
  .how-grid { grid-template-columns: 1fr; gap: 20px; }
}
@media (max-width: 520px) {
  .landing-container { padding-inline: 18px; }
  .nav-link { font-size: 0.84rem; }
  .primary-nav { gap: 8px 12px; }
  .primary-nav .nav-book { display: none; }
  .hero { padding-top: 36px; }
  h1 { font-size: clamp(2.35rem, 10vw, 3.3rem); }
  .actions { flex-direction: column; gap: 10px; }
  .action-button { width: 100%; }
  .vehicle-card { min-height: 270px; padding: 20px; }
  .fleet-grid, .loading-grid { grid-template-columns: 1fr; gap: 14px; }
  .fleet-card { padding: 20px; }
  .section-heading { align-items: flex-start; }
  .site-footer { align-items: flex-start; flex-direction: column; }
}
@media (prefers-reduced-motion: reduce) {
  .fleet-card { transition: none; }
}
</style>

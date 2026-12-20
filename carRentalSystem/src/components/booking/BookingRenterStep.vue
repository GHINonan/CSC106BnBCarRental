<script setup>
import { nextTick, onMounted, ref } from 'vue'

const name = defineModel('name', { required: true })
const email = defineModel('email', { required: true })
const phone = defineModel('phone', { required: true })
const licenseFile = defineModel('licenseFile', { required: true })
const emit = defineEmits(['back', 'next'])
const heading = ref(null)
const licenseInput = ref(null)
const fields = { name: ref(null), email: ref(null), phone: ref(null) }
const errors = ref({ name: '', email: '', phone: '', license: '' })

onMounted(() => heading.value?.focus())

function selectLicense(event) {
  const file = event.target.files?.[0]
  errors.value.license = ''
  licenseFile.value = null

  if (!file) return
  if (!file.type.startsWith('image/')) {
    errors.value.license = 'Choose an image file.'
  } else if (file.size > 10 * 1024 * 1024) {
    errors.value.license = 'Image must be smaller than 10 MB.'
  } else {
    licenseFile.value = file
    return
  }

  event.target.value = ''
}

async function continueToReview() {
  errors.value = {
    name: name.value.trim() ? '' : 'Enter your full name.',
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())
      ? ''
      : 'Enter a valid email address.',
    phone: phone.value.replace(/\D/g, '').length >= 7 ? '' : 'Enter a valid phone number.',
    license: licenseFile.value ? '' : 'Choose a driver license image.',
  }

  const firstError = Object.keys(errors.value).find((field) => errors.value[field])
  if (firstError) {
    await nextTick()
    const input = firstError === 'license' ? licenseInput : fields[firstError]
    input.value?.focus()
    return
  }

  emit('next')
}
</script>

<template>
  <form class="booking-form" novalidate @submit.prevent="continueToReview">
    <h2 ref="heading" tabindex="-1">Renter information</h2>
    <v-text-field
      :ref="fields.name"
      v-model="name"
      :error-messages="errors.name"
      autocomplete="name"
      aria-required="true"
      label="Full name"
      variant="outlined"
      @update:model-value="errors.name = ''"
    />
    <v-text-field
      :ref="fields.email"
      v-model="email"
      :error-messages="errors.email"
      autocomplete="email"
      aria-required="true"
      label="Email address"
      type="email"
      variant="outlined"
      @update:model-value="errors.email = ''"
    />
    <v-text-field
      :ref="fields.phone"
      v-model="phone"
      :error-messages="errors.phone"
      autocomplete="tel"
      aria-required="true"
      class="booking-field-full"
      label="Phone number"
      type="tel"
      variant="outlined"
      @update:model-value="errors.phone = ''"
    />
    <div class="license-field booking-field-full">
      <label for="license-photo">Driver license photo</label>
      <input
        id="license-photo"
        ref="licenseInput"
        :aria-describedby="errors.license ? 'license-help license-error' : 'license-help'"
        :aria-invalid="Boolean(errors.license)"
        aria-required="true"
        accept="image/*"
        class="license-input"
        type="file"
        @change="selectLicense"
      />
      <p id="license-help" class="license-help">Image only, maximum 10 MB.</p>
      <p v-if="licenseFile" class="selected-file">{{ licenseFile.name }}</p>
      <p v-if="errors.license" id="license-error" class="booking-error" role="alert">
        {{ errors.license }}
      </p>
    </div>
    <p class="privacy-note booking-field-full">
      This demo keeps the image in your browser; it is not uploaded.
    </p>
    <div class="booking-actions booking-field-full">
      <v-btn variant="text" @click="emit('back')">Back</v-btn>
      <v-btn color="primary" type="submit">Review details</v-btn>
    </div>
  </form>
</template>

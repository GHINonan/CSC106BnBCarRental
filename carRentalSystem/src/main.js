//import './assets/main.css'

import { createApp } from 'vue'
import App from './App.vue'
import router from './router'

// Vuetify
import 'vuetify/styles'
import './assets/styles/tokens.css'
import './assets/styles/admin.css'
import './assets/styles/booking.css'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'



const app = createApp(App)
const vuetify = createVuetify({
  components,
  directives,
  theme: {
    defaultTheme: 'light',
    themes: {
      light: {
        colors: {
          primary: '#6658d3',
        },
        variables: {
          'font-body': '"Montserrat", sans-serif',
          'font-heading': '"Montserrat", sans-serif',
        },
      },
    },
  },
})

app.use(router)
app.use(vuetify)

app.mount('#app')
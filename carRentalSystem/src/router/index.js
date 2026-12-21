import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import { getAdminUser } from '../services/adminAuth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/book-rental',
      name: 'book-rental',
      component: () => import('../views/BookRentalView.vue'),
    },
    {
      path: '/track-booking',
      name: 'track-booking',
      component: () => import('../views/TrackBookingView.vue'),
    },
    {
      path: '/driver-license',
      name: 'driver-license',
      component: () => import('../views/DriverLicenseView.vue'),
    },
    {
      path: '/payment',
      name: 'payment',
      component: () => import('../views/PaymentView.vue'),
    },
    {
      path: '/admin/login',
      name: 'admin-login',
      component: () => import('../views/AdminLoginView.vue'),
    },
    {
      path: '/admin',
      name: 'admin-dashboard',
      component: () => import('../views/AdminDashboardView.vue'),
      meta: { requiresAdmin: true },
    },
  ],
})

router.beforeEach(async (to) => {
  if (!to.meta.requiresAdmin) return true
  try {
    const admin = await getAdminUser()
    if (!admin) return { name: 'admin-login' }
    return true
  } catch {
    return { name: 'admin-login' }
  }
})

export default router

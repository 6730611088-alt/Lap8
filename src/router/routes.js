const routes = [
  {
    path: '/login',
    component: () => import('../pages/LoginPage.vue'),
    meta: { guestOnly: true },
  },
  {
    path: '/register',
    component: () => import('../pages/RegisterPage.vue'),
    meta: { guestOnly: true },
  },
  {
    path: '/',
    component: () => import('../layouts/MainLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      { path: '', component: () => import('../pages/DashboardPage.vue') },
      { path: 'flights', component: () => import('../pages/FlightsPage.vue') },
      { path: 'bookings', component: () => import('../pages/BookingsPage.vue') },
      { path: 'passengers', component: () => import('../pages/PassengersPage.vue') },
      { path: 'profile', component: () => import('../pages/ProfilePage.vue') },
      {
        path: 'admin/flights',
        component: () => import('../pages/AdminFlightsPage.vue'),
        meta: { roles: ['admin'] },
      },
    ],
  },
  {
    path: '/:catchAll(.*)*',
    component: () => import('../pages/ErrorNotFound.vue'),
  },
]

export default routes

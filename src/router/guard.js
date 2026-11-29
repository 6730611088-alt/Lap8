import { Notify } from 'quasar'
import { useAuthStore } from '@/stores/auth'

export async function authGuard(to) {
  const auth = useAuthStore()

  if (auth.token && !auth.user) {
    await auth.restore()
  }

  if (to.meta.requiresAuth && !auth.isLoggedIn) {
    return { path: '/login', query: { redirect: to.fullPath } }
  }

  if (to.meta.guestOnly && auth.isLoggedIn) {
    return { path: '/' }
  }

  if (to.meta.roles && !to.meta.roles.includes(auth.user?.role)) {
    Notify.create({ type: 'negative', message: 'คุณไม่มีสิทธิ์เข้าถึงหน้านี้ (เฉพาะผู้ดูแลระบบ)', position: 'top' })
    return { path: '/' }
  }
}

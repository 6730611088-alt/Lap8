import { defineStore } from 'pinia'
import { api, getList, toMessage } from '@/api/http'
import { cleanRegister } from '@/services/rules'
import { hashPassword } from '@/utils/hash'

const SESSION_KEY = 'skybook_session'

const publicUser = (u) => ({
  id: String(u.id),
  username: u.username,
  name: u.name,
  role: u.role,
})

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem(SESSION_KEY) || '',
    user: null,
    loading: false,
    error: null,
  }),

  getters: {
    isLoggedIn: (state) => !!state.token,
    isAdmin: (state) => state.user?.role === 'admin',
    displayName: (state) => state.user?.name || state.user?.username || '',
  },

  actions: {
    setSession(user) {
      this.user = publicUser(user)
      this.token = this.user.id
      localStorage.setItem(SESSION_KEY, this.token)
    },

    async login(username, password) {
      this.loading = true
      this.error = null

      try {
        const name = username.trim().toLowerCase()
        const hash = await hashPassword(name, password)

        const users = await getList('/users')

        const found = users.find(
          (u) => u.username === name && u.passwordHash === hash
        )

        if (!found) {
          this.logout()
          this.error = 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง'
          return false
        }

        this.setSession(found)
        return true

      } catch (err) {
        this.logout()
        this.error = toMessage(err)
        return false

      } finally {
        this.loading = false
      }
    },

    async register(payload) {
      this.loading = true
      this.error = null

      try {
        const { error, data } = cleanRegister(payload)

        if (error) {
          this.error = error
          return false
        }

        const users = await getList('/users')

        const exists = users.some(
          (u) => u.username === data.username
        )

        if (exists) {
          this.error = 'Username นี้ถูกใช้งานแล้ว'
          return false
        }

        const res = await api.post('/users', {
          username: data.username,
          name: data.name,
          role: 'user',
          passwordHash: await hashPassword(
            data.username,
            data.password
          ),
        })

        this.setSession(res.data)
        return true

      } catch (err) {
        this.error = toMessage(err)
        return false

      } finally {
        this.loading = false
      }
    },

    async restore() {
      if (!this.token) return

      try {
        const res = await api.get(`/users/${this.token}`)
        this.user = publicUser(res.data)

      } catch {
        this.logout()
      }
    },

    logout() {
      this.token = ''
      this.user = null
      this.error = null

      localStorage.removeItem(SESSION_KEY)
    },
  },
})

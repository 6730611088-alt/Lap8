import { defineStore } from 'pinia'
import { api, getList, getSecondList, toMessage } from '@/api/http'
import { bookedCount, cleanFlight, withAvailability } from '@/services/rules'
import { useAuthStore } from '@/stores/auth'

function requireAdmin() {
  if (!useAuthStore().isAdmin) {
    throw new Error('เฉพาะผู้ดูแลระบบเท่านั้นที่จัดการเที่ยวบินได้')
  }
}

export const useFlightsStore = defineStore('flights', {
  state: () => ({
    items: [],
    loading: false,
    saving: false,
    error: null,
  }),

  actions: {
    async fetchAll() {
      this.loading = true
      this.error = null

      try {
        const [flights, bookings] = await Promise.all([
          getList('/flights'),
          getSecondList('/bookings'),
        ])

        this.items = withAvailability(flights, bookings)
      } catch (err) {
        this.error = toMessage(err)
      } finally {
        this.loading = false
      }
    },

    async create(payload) {
      requireAdmin()

      const { error, data } = cleanFlight(payload)
      if (error) throw new Error(error)

      this.saving = true

      try {
        const res = await api.post('/flights', data)

        const created = {
          ...res.data,
          available: Number(res.data.seats),
        }

        this.items = [...this.items, created].sort((a, b) =>
          String(a.departAt).localeCompare(String(b.departAt))
        )

        return res.data
      } finally {
        this.saving = false
      }
    },

    async update(id, payload) {
      requireAdmin()

      const { error, data } = cleanFlight(payload)
      if (error) throw new Error(error)

      this.saving = true

      try {
        const booked = bookedCount(id, await getSecondList('/bookings'))

        if (data.seats < booked) {
          throw new Error(`ลดที่นั่งไม่ได้ เพราะมีการจองแล้ว ${booked} ที่นั่ง`)
        }

        const res = await api.put(`/flights/${id}`, data)

        const i = this.items.findIndex((f) => f.id === id)

        if (i !== -1) {
          this.items[i] = {
            ...res.data,
            available: Number(res.data.seats) - booked,
          }
        }

        return res.data
      } finally {
        this.saving = false
      }
    },

    async remove(id) {
      requireAdmin()

      const booked = bookedCount(id, await getSecondList('/bookings'))

      if (booked > 0) {
        throw new Error('ลบไม่ได้ เพราะเที่ยวบินนี้มีผู้จองแล้ว')
      }

      await api.delete(`/flights/${id}`)
      this.items = this.items.filter((f) => f.id !== id)
    },

    reset() {
      this.items = []
      this.error = null
    },
  },
})

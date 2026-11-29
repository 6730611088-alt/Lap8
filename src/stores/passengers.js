import { defineStore } from 'pinia'
import { secondApi, getSecondList, toMessage } from '@/api/http'
import { cleanPassenger } from '@/services/rules'
import { useAuthStore } from '@/stores/auth'

const mine = (list) => {
  const me = useAuthStore().user?.id

  return list.filter((p) => String(p.userId) === String(me))
}

export const usePassengersStore = defineStore('passengers', {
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
        this.items = mine(await getSecondList('/passengers'))
      } catch (err) {
        this.error = toMessage(err)
      } finally {
        this.loading = false
      }
    },

    async create(payload) {
      const { error, data } = cleanPassenger(payload)

      if (error) throw new Error(error)

      this.saving = true

      try {
        const res = await secondApi.post('/passengers', {
          userId: String(useAuthStore().user.id),
          ...data,
        })

        this.items.push(res.data)

        return res.data
      } finally {
        this.saving = false
      }
    },

    async update(id, payload) {
      const current = this.items.find((p) => p.id === id)

      if (!current) throw new Error('ไม่พบข้อมูลผู้โดยสาร')

      const { error, data } = cleanPassenger(payload)

      if (error) throw new Error(error)

      this.saving = true

      try {
        const res = await secondApi.put(`/passengers/${id}`, {
          userId: current.userId,
          ...data,
        })

        const i = this.items.findIndex((p) => p.id === id)

        if (i !== -1) this.items[i] = res.data

        return res.data
      } finally {
        this.saving = false
      }
    },

    async remove(id) {
      if (!this.items.some((p) => p.id === id)) {
        throw new Error('ไม่พบข้อมูลผู้โดยสาร')
      }

      const bookings = await getSecondList('/bookings')

      if (bookings.some((b) => String(b.passengerId) === String(id))) {
        throw new Error('ลบไม่ได้ เพราะผู้โดยสารคนนี้มีการจองอยู่ (ยกเลิกการจองก่อน)')
      }

      await secondApi.delete(`/passengers/${id}`)

      this.items = this.items.filter((p) => p.id !== id)
    },

    reset() {
      this.items = []
      this.error = null
    },
  },
})

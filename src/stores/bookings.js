import { defineStore } from 'pinia'
import {
  secondApi,
  getSecondList,
  getSecondOrNull,
  getOrNull,
  toMessage,
} from '@/api/http'

import { bookingPrice, checkBooking, newBookingRef } from '@/services/rules'
import { useAuthStore } from '@/stores/auth'

export const useBookingsStore = defineStore('bookings', {
  state: () => ({
    items: [],
    all: [],
    loading: false,
    saving: false,
    error: null,
  }),

  actions: {
    async fetchAll() {
      this.loading = true
      this.error = null

      try {
        const me = useAuthStore().user?.id

        this.all = await getSecondList('/bookings')

        this.items = this.all.filter(
          (b) => String(b.userId) === String(me)
        )
      } catch (err) {
        this.error = toMessage(err)
      } finally {
        this.loading = false
      }
    },

    async loadContext(flightId, passengerId) {
      const [flight, passenger, bookings] = await Promise.all([
        getOrNull(`/flights/${flightId}`),
        getSecondOrNull(`/passengers/${passengerId}`),
        getSecondList('/bookings'),
      ])

      return { flight, passenger, bookings }
    },

    async create({ flightId, passengerId, seatClass }) {
      const userId = String(useAuthStore().user.id)

      this.saving = true

      try {
        const ctx = await this.loadContext(flightId, passengerId)

        const problem = checkBooking({
          ...ctx,
          seatClass,
          userId,
        })

        if (problem) throw new Error(problem)

        const res = await secondApi.post('/bookings', {
          userId,
          flightId: String(ctx.flight.id),
          passengerId: String(ctx.passenger.id),
          seatClass,
          price: bookingPrice(ctx.flight, seatClass),
          ref: newBookingRef(),
          bookedAt: new Date().toISOString(),
        })

        this.items.push(res.data)
        this.all.push(res.data)

        return res.data
      } finally {
        this.saving = false
      }
    },

    async update(id, { passengerId, seatClass }) {
      const current = this.items.find((b) => b.id === id)

      if (!current) throw new Error('ไม่พบข้อมูลการจอง')

      const userId = String(useAuthStore().user.id)

      this.saving = true

      try {
        const ctx = await this.loadContext(current.flightId, passengerId)

        const problem = checkBooking({
          ...ctx,
          seatClass,
          userId,
          current,
        })

        if (problem) throw new Error(problem)

        const res = await secondApi.put(`/bookings/${id}`, {
          ...current,
          passengerId: String(ctx.passenger.id),
          seatClass,
          price: bookingPrice(ctx.flight, seatClass),
        })

        for (const list of [this.items, this.all]) {
          const i = list.findIndex((b) => b.id === id)
          if (i !== -1) list[i] = res.data
        }

        return res.data
      } finally {
        this.saving = false
      }
    },

    async remove(id) {
      if (!this.items.some((b) => b.id === id)) {
        throw new Error('ไม่พบข้อมูลการจอง')
      }

      await secondApi.delete(`/bookings/${id}`)

      this.items = this.items.filter((b) => b.id !== id)
      this.all = this.all.filter((b) => b.id !== id)
    },

    reset() {
      this.items = []
      this.all = []
      this.error = null
    },
  },
})

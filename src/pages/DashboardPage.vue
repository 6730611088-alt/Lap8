<template>
  <q-page padding class="q-mx-auto" style="max-width: 1000px">
    <div class="text-h5 q-mb-xs">สวัสดี, {{ auth.displayName }} ✈️</div>
    <div class="text-grey-7 q-mb-md">
      {{ auth.isAdmin ? 'ภาพรวมระบบสำหรับผู้ดูแลระบบ' : 'ภาพรวมการเดินทางของคุณ' }}
    </div>

    <div v-if="loading" class="text-center q-pa-xl">
      <q-spinner color="primary" size="40px" />
      <div class="q-mt-sm">กำลังโหลดข้อมูล...</div>
    </div>

    <q-banner v-else-if="error" class="bg-red-1 text-negative rounded-borders">
      เกิดข้อผิดพลาด: {{ error }}
      <template #action>
        <q-btn flat color="negative" label="ลองใหม่" @click="load" />
      </template>
    </q-banner>

    <!-- ผู้ดูแลระบบ -->
    <div v-else-if="auth.isAdmin" class="row q-col-gutter-md">
      <div v-for="c in adminCards" :key="c.label" class="col-12 col-sm-6 col-md-3">
        <q-card flat bordered>
          <q-card-section>
            <div class="text-caption text-grey-7">{{ c.label }}</div>
            <div class="text-h4 text-weight-bold" :class="c.color">{{ c.value }}</div>
          </q-card-section>
        </q-card>
      </div>
      <div class="col-12">
        <q-btn color="primary" icon="flight" label="จัดการเที่ยวบิน" to="/admin/flights" />
      </div>
    </div>

    <!-- ผู้ใช้ทั่วไป -->
    <div v-else class="row q-col-gutter-md">
      <div class="col-12 col-sm-4">
        <q-card flat bordered class="cursor-pointer" @click="router.push('/bookings')">
          <q-card-section>
            <div class="text-caption text-grey-7">การจองทั้งหมด</div>
            <div class="text-h4 text-primary text-weight-bold">{{ bookings.items.length }}</div>
          </q-card-section>
        </q-card>
      </div>
      <div class="col-12 col-sm-4">
        <q-card flat bordered class="cursor-pointer" @click="router.push('/passengers')">
          <q-card-section>
            <div class="text-caption text-grey-7">ผู้โดยสารที่บันทึกไว้</div>
            <div class="text-h4 text-teal-7 text-weight-bold">{{ passengers.items.length }}</div>
          </q-card-section>
        </q-card>
      </div>
      <div class="col-12 col-sm-4">
        <q-card flat bordered>
          <q-card-section>
            <div class="text-caption text-grey-7">ยอดรวมค่าตั๋ว</div>
            <div class="text-h4 text-orange-8 text-weight-bold">{{ money(total) }}</div>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-12">
        <q-card flat bordered>
          <q-card-section class="row items-center">
            <div class="text-subtitle1 text-weight-medium">การเดินทางที่กำลังจะมาถึง</div>
            <q-space />
            <q-btn color="primary" icon="search" label="ค้นหาเที่ยวบิน" to="/flights" />
          </q-card-section>
          <q-separator />
          <q-list separator>
            <q-item v-if="trips.length === 0">
              <q-item-section class="text-grey-6">ยังไม่มีการจอง ลองค้นหาเที่ยวบินได้เลย</q-item-section>
            </q-item>
            <q-item v-for="t in trips" :key="t.id">
              <q-item-section avatar><q-icon name="flight_takeoff" color="primary" /></q-item-section>
              <q-item-section>
                <q-item-label>{{ t.flight.flightNo }} · {{ t.flight.from }} → {{ t.flight.to }}</q-item-label>
                <q-item-label caption>{{ t.passenger?.name }} · {{ seatClassLabel(t.seatClass) }} · รหัสจอง {{ t.ref }}</q-item-label>
              </q-item-section>
              <q-item-section side>{{ dateTime(t.flight.departAt) }}</q-item-section>
            </q-item>
          </q-list>
        </q-card>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { getList, toMessage } from '@/api/http'
import { useAuthStore } from '@/stores/auth'
import { useBookingsStore } from '@/stores/bookings'
import { useFlightsStore } from '@/stores/flights'
import { usePassengersStore } from '@/stores/passengers'
import { dateTime, hasDeparted, money, seatClassLabel } from '@/utils/format'

const router = useRouter()
const auth = useAuthStore()
const flights = useFlightsStore()
const passengers = usePassengersStore()
const bookings = useBookingsStore()

const loading = ref(false)
const error = ref(null)
const allUsers = ref([])

const total = computed(() => bookings.items.reduce((sum, b) => sum + Number(b.price), 0))

const trips = computed(() =>
  bookings.items
    .map((b) => ({
      ...b,
      flight: flights.items.find((f) => f.id === b.flightId),
      passenger: passengers.items.find((p) => p.id === b.passengerId),
    }))
    .filter((t) => t.flight && !hasDeparted(t.flight))
    .sort((a, b) => a.flight.departAt.localeCompare(b.flight.departAt))
    .slice(0, 5),
)

const adminCards = computed(() => [
  { label: 'เที่ยวบิน', value: flights.items.length, color: 'text-primary' },
  { label: 'การจองทั้งหมด', value: bookings.all.length, color: 'text-teal-7' },
  { label: 'ผู้ใช้งาน', value: allUsers.value.filter((u) => u.role === 'user').length, color: 'text-orange-8' },
  { label: 'รายได้รวม', value: money(bookings.all.reduce((sum, b) => sum + Number(b.price), 0)), color: 'text-green-7' },
])

async function load() {
  loading.value = true
  error.value = null
  try {
    if (auth.isAdmin) {
      allUsers.value = await getList('/users')
      await Promise.all([flights.fetchAll(), bookings.fetchAll()])
      error.value = flights.error || bookings.error
    } else {
      await Promise.all([flights.fetchAll(), passengers.fetchAll(), bookings.fetchAll()])
      error.value = flights.error || passengers.error || bookings.error
    }
  } catch (err) {
    error.value = toMessage(err)
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

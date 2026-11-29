<template>
  <ResourcePage
    title="การจองของฉัน"
    icon="confirmation_number"
    item-label="การจอง"
    :store="store"
    :preload="[flights, passengers]"
    :fields="fields"
  >
    <template #summary>
      <q-banner v-if="!passengers.loading && passengers.items.length === 0" class="bg-orange-1 text-orange-10 rounded-borders q-mb-md">
        ยังไม่มีรายชื่อผู้โดยสาร ต้องเพิ่มผู้โดยสารก่อนจึงจะจองได้
        <template #action>
          <q-btn flat color="orange-10" label="ไปเพิ่มผู้โดยสาร" to="/passengers" />
        </template>
      </q-banner>
      <div class="row q-gutter-sm q-mb-md">
        <q-chip color="blue-2">การจองทั้งหมด {{ store.items.length }}</q-chip>
        <q-chip color="green-2">ยอดรวม {{ money(total) }}</q-chip>
      </div>
    </template>
  </ResourcePage>
</template>

<script setup>
import { computed } from 'vue'
import ResourcePage from '@/components/ResourcePage.vue'
import { useBookingsStore } from '@/stores/bookings'
import { useFlightsStore } from '@/stores/flights'
import { usePassengersStore } from '@/stores/passengers'
import { SEAT_CLASSES, dateTime, hasDeparted, money } from '@/utils/format'

const store = useBookingsStore()
const flights = useFlightsStore()
const passengers = usePassengersStore()

const total = computed(() => store.items.reduce((sum, b) => sum + Number(b.price), 0))
const flightOf = (row) => flights.items.find((f) => f.id === row.flightId)

const fields = computed(() => [
  { name: 'ref', label: 'รหัสจอง', form: false },
  {
    name: 'flightId',
    label: 'เที่ยวบิน',
    type: 'select',
    required: true,
    disableOnEdit: true,
    options: flights.items
      .filter((f) => !hasDeparted(f))
      .map((f) => ({
        label: `${f.flightNo}  ${f.from} → ${f.to}  ${dateTime(f.departAt)}  (ว่าง ${f.available})`,
        value: f.id,
      })),
    format: (v) => {
      const f = flights.items.find((x) => x.id === v)
      return f ? `${f.flightNo} ${f.from} → ${f.to}` : `#${v}`
    },
  },
  {
    name: 'passengerId',
    label: 'ผู้โดยสาร',
    type: 'select',
    required: true,
    options: passengers.items.map((p) => ({ label: p.name, value: p.id })),
  },
  { name: 'seatClass', label: 'ชั้นโดยสาร', type: 'select', required: true, default: 'economy', options: SEAT_CLASSES, format: (v) => (v === 'business' ? 'ธุรกิจ' : 'ประหยัด') },
  { name: 'departAt', label: 'เวลาออก', form: false, compute: (row) => dateTime(flightOf(row)?.departAt) },
  { name: 'price', label: 'ราคา', form: false, format: (v) => money(v) },
])
</script>

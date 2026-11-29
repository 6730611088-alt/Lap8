<template>
  <q-page padding class="q-mx-auto" style="max-width: 1000px">
    <div class="row items-center q-mb-md q-gutter-sm">
      <q-icon name="flight_takeoff" size="30px" color="primary" />
      <div class="text-h5 text-weight-medium">ค้นหาเที่ยวบิน</div>
    </div>

    <q-card flat bordered class="q-pa-md q-mb-md">
      <div class="row q-col-gutter-md items-center">
        <div class="col-12 col-sm-3">
          <q-select v-model="from" :options="fromOptions" label="ต้นทาง" emit-value map-options clearable outlined dense />
        </div>
        <div class="col-12 col-sm-3">
          <q-select v-model="to" :options="toOptions" label="ปลายทาง" emit-value map-options clearable outlined dense />
        </div>
        <div class="col-12 col-sm-3">
          <q-input v-model="date" type="date" label="วันเดินทาง" stack-label clearable outlined dense />
        </div>
        <div class="col-12 col-sm-3">
          <q-btn flat color="primary" icon="restart_alt" label="ล้างตัวกรอง" class="full-width" @click="clearFilters" />
        </div>
      </div>
    </q-card>

    <div v-if="flights.loading" class="text-center q-pa-xl">
      <q-spinner color="primary" size="40px" />
      <div class="q-mt-sm">กำลังโหลดเที่ยวบิน...</div>
    </div>

    <q-banner v-else-if="flights.error" class="bg-red-1 text-negative rounded-borders">
      <template #avatar><q-icon name="error" color="negative" /></template>
      เกิดข้อผิดพลาด: {{ flights.error }}
      <template #action>
        <q-btn flat color="negative" label="ลองใหม่" @click="load" />
      </template>
    </q-banner>

    <div v-else-if="results.length === 0" class="column items-center q-pa-xl text-grey-6">
      <q-icon name="search_off" size="56px" />
      <div class="q-mt-sm">ไม่พบเที่ยวบินที่ตรงกับเงื่อนไข</div>
    </div>

    <div v-else class="q-gutter-md">
      <q-card v-for="f in results" :key="f.id" flat bordered>
        <q-card-section class="row items-center q-col-gutter-md">
          <div class="col-12 col-md-3">
            <div class="text-subtitle1 text-weight-bold">{{ f.airline }}</div>
            <div class="text-caption text-grey-7">{{ f.flightNo }}</div>
          </div>

          <div class="col-12 col-md-5">
            <div class="row items-center no-wrap justify-between">
              <div class="text-center">
                <div class="text-h6">{{ timeOnly(f.departAt) }}</div>
                <div class="text-caption">{{ f.from }} · {{ cityOf(f.from) }}</div>
              </div>
              <div class="text-center text-grey-7 q-px-sm">
                <q-icon name="flight" size="22px" style="transform: rotate(90deg)" />
                <div class="text-caption">{{ duration(f) }}</div>
              </div>
              <div class="text-center">
                <div class="text-h6">{{ timeOnly(f.arriveAt) }}</div>
                <div class="text-caption">{{ f.to }} · {{ cityOf(f.to) }}</div>
              </div>
            </div>
            <div class="text-caption text-grey-7 text-center q-mt-xs">{{ dateOnly(f.departAt) }}</div>
          </div>

          <div class="col-12 col-md-4 text-right">
            <div class="text-h6 text-primary text-weight-bold">{{ money(f.price) }}</div>
            <q-badge :color="f.available === 0 ? 'grey' : f.available <= 10 ? 'orange' : 'green'" class="q-mb-sm">
              {{ f.available === 0 ? 'ที่นั่งเต็ม' : `เหลือ ${f.available} ที่นั่ง` }}
            </q-badge>
            <div>
              <q-btn color="primary" icon="airplane_ticket" label="จอง" :disable="f.available === 0" @click="openBook(f)" />
            </div>
          </div>
        </q-card-section>
      </q-card>
    </div>

    <q-dialog v-model="dialog" persistent>
      <q-card style="width: 480px; max-width: 95vw">
        <q-form @submit="confirmBooking">
          <q-card-section class="text-h6">จองเที่ยวบิน</q-card-section>

          <q-card-section v-if="selected" class="q-pt-none">
            <div class="text-subtitle1">{{ selected.flightNo }} · {{ selected.from }} → {{ selected.to }}</div>
            <div class="text-caption text-grey-7">{{ dateTime(selected.departAt) }} · {{ selected.airline }}</div>
          </q-card-section>

          <q-card-section class="q-gutter-md">
            <q-banner v-if="passengers.items.length === 0" class="bg-orange-1 text-orange-10 rounded-borders">
              ยังไม่มีรายชื่อผู้โดยสาร กรุณาเพิ่มผู้โดยสารก่อน
              <template #action>
                <q-btn flat color="orange-10" label="ไปเพิ่มผู้โดยสาร" to="/passengers" />
              </template>
            </q-banner>

            <q-select
              v-model="form.passengerId"
              :options="passengerOptions"
              label="ผู้โดยสาร"
              emit-value
              map-options
              outlined
              dense
              :rules="[(v) => !!v || 'กรุณาเลือกผู้โดยสาร']"
            />
            <q-option-group v-model="form.seatClass" :options="seatClassOptions" type="radio" />

            <div v-if="selected" class="text-h6 text-primary text-right">
              ราคา {{ money(Math.round(selected.price * (form.seatClass === 'business' ? 2 : 1))) }}
            </div>
          </q-card-section>

          <q-card-actions align="right">
            <q-btn flat label="ยกเลิก" v-close-popup />
            <q-btn type="submit" color="primary" label="ยืนยันการจอง" :loading="bookings.saving" />
          </q-card-actions>
        </q-form>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { toMessage } from '@/api/http'
import { useBookingsStore } from '@/stores/bookings'
import { useFlightsStore } from '@/stores/flights'
import { usePassengersStore } from '@/stores/passengers'
import { cityOf } from '@/utils/airports'
import { SEAT_CLASSES, dateOnly, dateTime, duration, hasDeparted, money, timeOnly } from '@/utils/format'

const $q = useQuasar()
const router = useRouter()
const flights = useFlightsStore()
const passengers = usePassengersStore()
const bookings = useBookingsStore()

const from = ref(null)
const to = ref(null)
const date = ref(null)

const dialog = ref(false)
const selected = ref(null)
const form = reactive({ passengerId: null, seatClass: 'economy' })
const seatClassOptions = SEAT_CLASSES

const upcoming = computed(() => flights.items.filter((f) => !hasDeparted(f)))

const uniq = (arr) => [...new Set(arr)]
const toOption = (code) => ({ label: `${code} - ${cityOf(code)}`, value: code })
const fromOptions = computed(() => uniq(upcoming.value.map((f) => f.from)).map(toOption))
const toOptions = computed(() => uniq(upcoming.value.map((f) => f.to)).map(toOption))

const results = computed(() =>
  upcoming.value.filter(
    (f) =>
      (!from.value || f.from === from.value) &&
      (!to.value || f.to === to.value) &&
      (!date.value || f.departAt.startsWith(String(date.value).replaceAll('/', '-'))),
  ),
)

const passengerOptions = computed(() => passengers.items.map((p) => ({ label: p.name, value: p.id })))

function clearFilters() {
  from.value = null
  to.value = null
  date.value = null
}

function openBook(flight) {
  selected.value = flight
  form.passengerId = passengers.items.length === 1 ? passengers.items[0].id : null
  form.seatClass = 'economy'
  dialog.value = true
}

async function confirmBooking() {
  try {
    await bookings.create({
      flightId: selected.value.id,
      passengerId: form.passengerId,
      seatClass: form.seatClass,
    })
    dialog.value = false
    $q.notify({
      type: 'positive',
      message: 'จองเที่ยวบินสำเร็จ',
      position: 'top',
      actions: [{ label: 'ดูการจอง', color: 'white', handler: () => router.push('/bookings') }],
    })
    flights.fetchAll()
  } catch (err) {
    $q.notify({ type: 'negative', message: toMessage(err), position: 'top' })
  }
}

function load() {
  flights.reset()
  flights.fetchAll()
  passengers.fetchAll()
}

onMounted(load)
</script>

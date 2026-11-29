<template>
  <ResourcePage title="จัดการเที่ยวบิน (ผู้ดูแลระบบ)" icon="flight" item-label="เที่ยวบิน" :store="store" :fields="fields">
    <template #summary="{ items }">
      <div class="row q-gutter-sm q-mb-md">
        <q-chip color="blue-2">เที่ยวบินทั้งหมด {{ items.length }}</q-chip>
        <q-chip color="green-2">ที่นั่งว่างรวม {{ items.reduce((s, f) => s + f.available, 0) }}</q-chip>
      </div>
    </template>
  </ResourcePage>
</template>

<script setup>
import ResourcePage from '@/components/ResourcePage.vue'
import { useFlightsStore } from '@/stores/flights'
import { airportOptions } from '@/utils/airports'
import { dateTime, money } from '@/utils/format'

const store = useFlightsStore()

const fields = [
  { name: 'flightNo', label: 'เที่ยวบิน', type: 'text', required: true },
  { name: 'airline', label: 'สายการบิน', type: 'text', required: true },
  { name: 'from', label: 'ต้นทาง', type: 'select', required: true, options: airportOptions, format: (v) => v },
  { name: 'to', label: 'ปลายทาง', type: 'select', required: true, options: airportOptions, format: (v) => v },
  { name: 'departAt', label: 'เวลาออก', type: 'datetime', required: true, format: (v) => dateTime(v) },
  { name: 'arriveAt', label: 'เวลาถึง', type: 'datetime', required: true, table: false },
  { name: 'price', label: 'ราคา (บาท)', type: 'number', required: true, min: 1, max: 1000000, default: 1500, format: (v) => money(v) },
  { name: 'seats', label: 'จำนวนที่นั่ง', type: 'number', required: true, min: 1, max: 500, default: 60 },
  { name: 'available', label: 'ที่นั่งว่าง', form: false, compute: (row) => row.available },
]
</script>

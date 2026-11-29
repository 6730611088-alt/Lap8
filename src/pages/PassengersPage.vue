<template>
  <ResourcePage title="รายชื่อผู้โดยสาร" icon="groups" item-label="ผู้โดยสาร" :store="store" :fields="fields" />
</template>

<script setup>
import ResourcePage from '@/components/ResourcePage.vue'
import { usePassengersStore } from '@/stores/passengers'

const store = usePassengersStore()

const fields = [
  { name: 'name', label: 'ชื่อ-นามสกุล', type: 'text', required: true },
  { name: 'idNumber', label: 'เลขบัตรประชาชน / พาสปอร์ต', type: 'text', required: true },
  { name: 'phone', label: 'เบอร์โทรศัพท์', type: 'text' },
]
</script>

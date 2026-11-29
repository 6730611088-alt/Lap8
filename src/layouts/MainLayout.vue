<template>
  <q-layout view="hHh Lpr lFf">
    <q-header elevated>
      <q-toolbar>
        <q-btn flat dense round icon="menu" aria-label="เมนู" @click="drawer = !drawer" />
        <q-toolbar-title><q-icon name="flight" class="q-mr-xs" />SkyBook</q-toolbar-title>
        <div class="gt-xs q-mr-sm">{{ auth.displayName }}</div>
        <q-btn flat round dense icon="logout" aria-label="ออกจากระบบ" @click="onLogout">
          <q-tooltip>ออกจากระบบ</q-tooltip>
        </q-btn>
      </q-toolbar>
    </q-header>

    <q-drawer v-model="drawer" show-if-above bordered :width="230">
      <q-list padding>
        <q-item-label header>เมนู</q-item-label>
        <q-item v-for="m in menus" :key="m.to" :to="m.to" exact clickable v-ripple active-class="text-primary bg-blue-1">
          <q-item-section avatar><q-icon :name="m.icon" /></q-item-section>
          <q-item-section>{{ m.label }}</q-item-section>
        </q-item>
        <q-separator class="q-my-sm" />
        <q-item clickable v-ripple @click="onLogout">
          <q-item-section avatar><q-icon name="logout" /></q-item-section>
          <q-item-section>ออกจากระบบ</q-item-section>
        </q-item>
      </q-list>
    </q-drawer>

    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const auth = useAuthStore()
const drawer = ref(false)

const menus = computed(() => [
  { to: '/', label: 'แดชบอร์ด', icon: 'dashboard' },
  { to: '/flights', label: 'ค้นหาเที่ยวบิน', icon: 'flight_takeoff' },
  { to: '/bookings', label: 'การจองของฉัน', icon: 'confirmation_number' },
  { to: '/passengers', label: 'ผู้โดยสาร', icon: 'groups' },
  ...(auth.isAdmin ? [{ to: '/admin/flights', label: 'จัดการเที่ยวบิน', icon: 'flight' }] : []),
  { to: '/profile', label: 'ข้อมูลผู้ใช้', icon: 'person' },
])

function onLogout() {
  auth.logout()
  router.push('/login')
}
</script>

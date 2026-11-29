
<template>
  <q-page padding class="q-mx-auto" style="max-width: 520px">
    <q-card flat bordered class="q-pa-md text-center">
      <q-avatar color="primary" text-color="white" size="80px" icon="person" />

      <div class="text-h5 q-mt-md">{{ auth.user?.name }}</div>
      <div class="text-grey-7">@{{ auth.user?.username }}</div>

      <q-separator class="q-my-md" />

      <q-list class="text-left">
        <q-item>
          <q-item-section>
            <q-item-label caption>User ID</q-item-label>
            <q-item-label>{{ auth.user?.id }}</q-item-label>
          </q-item-section>
        </q-item>

        <q-item>
          <q-item-section>
            <q-item-label caption>Username</q-item-label>
            <q-item-label>{{ auth.user?.username }}</q-item-label>
          </q-item-section>
        </q-item>

        <q-item>
          <q-item-section>
            <q-item-label caption>สิทธิ์การใช้งาน</q-item-label>
            <q-item-label>
              <q-badge :color="auth.isAdmin ? 'deep-orange' : 'primary'">
                {{ auth.isAdmin ? 'ผู้ดูแลระบบ (admin)' : 'ผู้ใช้งาน (user)' }}
              </q-badge>
            </q-item-label>
          </q-item-section>
        </q-item>

        <q-item>
          <q-item-section>
            <q-item-label caption>MockAPI ตัวที่ 1 (Users / Flights)</q-item-label>
            <q-item-label class="text-caption" style="word-break: break-all">
              {{ API_URL }}
            </q-item-label>
          </q-item-section>
        </q-item>

        <q-item>
          <q-item-section>
            <q-item-label caption>MockAPI ตัวที่ 2 (Passengers / Bookings)</q-item-label>
            <q-item-label class="text-caption" style="word-break: break-all">
              {{ API_URL_SECOND }}
            </q-item-label>
          </q-item-section>
        </q-item>
      </q-list>

      <q-btn
        color="negative"
        outline
        icon="logout"
        label="ออกจากระบบ"
        class="q-mt-md"
        @click="onLogout"
      />
    </q-card>
  </q-page>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { API_URL, API_URL_SECOND } from '@/api/http'

const router = useRouter()
const auth = useAuthStore()

function onLogout() {
  auth.logout()
  router.push('/login')
}
</script>

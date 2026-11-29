<template>
  <q-layout view="lHh Lpr lFf">
    <q-page-container>
      <q-page class="bg-blue-6 flex flex-center q-pa-md">
        <q-card class="q-pa-md" style="width: 100%; max-width: 380px">
          <div class="text-center q-mb-md">
            <q-avatar color="primary" text-color="white" icon="person_add" size="60px" />
            <div class="text-h5 q-mt-sm">สมัครสมาชิก</div>
          </div>

          <q-form class="q-gutter-md" @submit.prevent="handleRegister">
            <q-input v-model="name" outlined label="ชื่อที่แสดง" :rules="[(v) => !!v || 'กรุณากรอกชื่อ']" />
            <q-input
              v-model="username"
              outlined
              label="Username (a-z, 0-9, _ ยาว 3-20 ตัว)"
              autocomplete="username"
              :rules="[(v) => /^[a-zA-Z0-9_]{3,20}$/.test(v) || 'Username ไม่ถูกต้อง']"
            />
            <q-input
              v-model="password"
              outlined
              type="password"
              label="Password (อย่างน้อย 6 ตัว)"
              autocomplete="new-password"
              :rules="[(v) => v.length >= 6 || 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร']"
            />
            <q-input
              v-model="confirm"
              outlined
              type="password"
              label="ยืนยัน Password"
              autocomplete="new-password"
              :rules="[(v) => v === password || 'รหัสผ่านไม่ตรงกัน']"
            />

            <q-banner v-if="auth.error" class="bg-red-1 text-negative rounded-borders">
              {{ auth.error }}
            </q-banner>

            <q-btn type="submit" color="primary" label="สมัครสมาชิก" class="full-width" :loading="auth.loading" />
          </q-form>

          <div class="text-center q-mt-md text-body2">
            มีบัญชีแล้ว?
            <router-link to="/login">เข้าสู่ระบบ</router-link>
          </div>
        </q-card>
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const auth = useAuthStore()

const name = ref('')
const username = ref('')
const password = ref('')
const confirm = ref('')

async function handleRegister() {
  const ok = await auth.register({
    name: name.value.trim(),
    username: username.value.trim(),
    password: password.value,
  })
  if (ok) router.push('/')
}
</script>

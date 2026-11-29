<template>
  <q-layout view="lHh Lpr lFf">
    <q-page-container>
      <q-page class="bg-blue-6 flex flex-center q-pa-md">
        <q-card class="q-pa-md" style="width: 100%; max-width: 380px">
          <div class="text-center q-mb-md">
            <q-avatar color="primary" text-color="white" icon="flight" size="60px" />
            <div class="text-h5 q-mt-sm">SkyBook</div>
            <div class="text-caption text-grey">ระบบจองตั๋วเครื่องบิน</div>
          </div>

          <q-form class="q-gutter-md" @submit.prevent="handleLogin">
            <q-banner v-if="route.query.expired" class="bg-orange-1 text-orange-10 rounded-borders">
              เซสชันหมดอายุ กรุณาเข้าสู่ระบบอีกครั้ง
            </q-banner>

            <q-input
              v-model="username"
              outlined
              label="Username"
              autocomplete="username"
              :rules="[(v) => !!v || 'กรุณากรอก Username']"
            />
            <q-input
              v-model="password"
              outlined
              label="Password"
              autocomplete="current-password"
              :type="showPassword ? 'text' : 'password'"
              :rules="[(v) => !!v || 'กรุณากรอก Password']"
            >
              <template #append>
                <q-icon
                  :name="showPassword ? 'visibility_off' : 'visibility'"
                  class="cursor-pointer"
                  @click="showPassword = !showPassword"
                />
              </template>
            </q-input>

            <q-banner v-if="auth.error" class="bg-red-1 text-negative rounded-borders">
              {{ auth.error }}
            </q-banner>

            <q-btn type="submit" color="primary" label="เข้าสู่ระบบ" class="full-width" :loading="auth.loading" />
          </q-form>

          <div class="text-center q-mt-md text-body2">
            ยังไม่มีบัญชี?
            <router-link to="/register">สมัครสมาชิก</router-link>
          </div>
          <div class="text-center q-mt-sm text-caption text-grey-7">
            ผู้ใช้ทดลอง: <b>demo</b> / <b>demo1234</b><br />
            ผู้ดูแลระบบ: <b>admin</b> / <b>admin1234</b>
          </div>
        </q-card>
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const username = ref('')
const password = ref('')
const showPassword = ref(false)

async function handleLogin() {
  const ok = await auth.login(username.value.trim(), password.value)
  if (ok) router.push(route.query.redirect || '/')
}
</script>

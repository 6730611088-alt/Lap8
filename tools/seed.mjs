import { existsSync, readFileSync } from 'node:fs'
import { seedApi } from './seed-lib.mjs'

function readEnv() {
  if (!existsSync('.env')) return {}

  const values = {}

  for (const line of readFileSync('.env', 'utf8').split(/\r?\n/)) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/)

    if (match) values[match[1]] = match[2].trim()
  }

  return values
}

const env = { ...readEnv(), ...process.env }

const primaryUrl = env.QCLI_API_URL
const secondUrl = env.QCLI_API_URL_SECOND

const reset = process.argv.includes('--reset')

if (!primaryUrl || !secondUrl) {
  console.error('กรุณากำหนด QCLI_API_URL และ QCLI_API_URL_SECOND ในไฟล์ .env')
  process.exit(1)
}

console.log('กำลังเพิ่มข้อมูลตัวอย่างลง MockAPI ทั้งสองโปรเจกต์...')

try {
  await seedApi(primaryUrl, secondUrl, {
    reset,
    delayMs: 250,
    log: (message) => console.log(' -', message),
  })

  console.log('เสร็จแล้ว! ผู้ใช้: demo / demo1234 | ผู้ดูแลระบบ: admin / admin1234')
} catch (error) {
  console.error('Seed ไม่สำเร็จ:', error.message)
  process.exit(1)
}

import axios from 'axios'

// Quasar (app-vite v3) เปิดให้โค้ดฝั่ง client อ่านเฉพาะตัวแปรที่ขึ้นต้นด้วย QCLI_
export const API_URL = import.meta.env.QCLI_API_URL
export const API_URL_SECOND = import.meta.env.QCLI_API_URL_SECOND

if (!API_URL || !API_URL_SECOND) {
  console.error(
    'ยังไม่ได้ตั้งค่า QCLI_API_URL / QCLI_API_URL_SECOND — ตรวจสอบไฟล์ .env แล้วรีสตาร์ท dev server'
  )
}

export const api = axios.create({
  baseURL: API_URL,
  timeout: 30000,
})

export const secondApi = axios.create({
  baseURL: API_URL_SECOND,
  timeout: 30000,
})

export function toMessage(error) {
  if (error.response) {
    const status = error.response.status

    if (status === 404) return 'ไม่พบข้อมูลที่ร้องขอ (404 Not Found)'
    if (status === 429) return 'เรียก API บ่อยเกินไป กรุณารอสักครู่'
    if (status >= 500) return `เซิร์ฟเวอร์ผิดพลาด (${status})`

    return `คำขอไม่สำเร็จ (${status})`
  }

  if (error.code === 'ECONNABORTED') {
    return 'เซิร์ฟเวอร์ตอบสนองช้าเกินไป'
  }

  if (error.request) {
    return 'ไม่สามารถเชื่อมต่อ API ได้ กรุณาตรวจสอบ URL'
  }

  return error.message || 'เกิดข้อผิดพลาด'
}

function checkList(data, path) {
  if (Array.isArray(data)) {
    return data
  }

  if (Array.isArray(data?.data)) {
    return data.data
  }

  throw new Error(`ข้อมูล ${path} ไม่ใช่รายการข้อมูล กรุณาตรวจสอบ MockAPI`)
}

export async function getList(path) {
  try {
    const res = await api.get(path)
    return checkList(res.data, path)
  } catch (error) {
    if (error.response?.status === 404) return []
    throw error
  }
}

export async function getSecondList(path) {
  try {
    const res = await secondApi.get(path)
    return checkList(res.data, path)
  } catch (error) {
    if (error.response?.status === 404) return []
    throw error
  }
}

export async function getOrNull(path) {
  try {
    return (await api.get(path)).data
  } catch (error) {
    if (error.response?.status === 404) return null
    throw error
  }
}

export async function getSecondOrNull(path) {
  try {
    return (await secondApi.get(path)).data
  } catch (error) {
    if (error.response?.status === 404) return null
    throw error
  }
}

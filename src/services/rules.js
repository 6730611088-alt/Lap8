
const TZ = ':00+07:00'
export const CLASS_MULTIPLIER = { economy: 1, business: 2 }
const DT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/
const isStr = (v) => typeof v === 'string'
const toNum = (v) => (v === '' || v === null || v === undefined ? NaN : Number(v))
const same = (a, b) => String(a) === String(b)

export const bookedCount = (flightId, bookings) => bookings.filter((b) => same(b.flightId, flightId)).length

export function withAvailability(flights, bookings) {
  return flights
    .map((f) => ({ ...f, available: Number(f.seats) - bookedCount(f.id, bookings) }))
    .sort((a, b) => String(a.departAt).localeCompare(String(b.departAt)))
}

export const hasDeparted = (flight, now = Date.now()) => Date.parse(flight.departAt + TZ) < now
export const bookingPrice = (flight, seatClass) => Math.round(Number(flight.price) * (CLASS_MULTIPLIER[seatClass] || 1))
export const newBookingRef = () => 'SB' + Math.random().toString(16).slice(2, 8).toUpperCase()

export function cleanFlight(b) {
  const flightNo = isStr(b.flightNo) ? b.flightNo.trim().toUpperCase() : ''
  const airline = isStr(b.airline) ? b.airline.trim() : ''
  const from = isStr(b.from) ? b.from.trim().toUpperCase() : ''
  const to = isStr(b.to) ? b.to.trim().toUpperCase() : ''
  const price = toNum(b.price)
  const seats = toNum(b.seats)
  if (!flightNo) return { error: 'กรุณากรอกเลขที่เที่ยวบิน' }
  if (!airline) return { error: 'กรุณากรอกสายการบิน' }
  if (!/^[A-Z]{3}$/.test(from) || !/^[A-Z]{3}$/.test(to)) return { error: 'กรุณาเลือกสนามบินต้นทางและปลายทาง' }
  if (from === to) return { error: 'ต้นทางและปลายทางต้องไม่ใช่สนามบินเดียวกัน' }
  if (!DT.test(b.departAt || '') || !DT.test(b.arriveAt || '')) return { error: 'กรุณาระบุวันเวลาออกและถึงให้ถูกต้อง' }
  if (Date.parse(b.arriveAt + TZ) <= Date.parse(b.departAt + TZ)) return { error: 'เวลาถึงต้องหลังเวลาออกเดินทาง' }
  if (!(price > 0 && price <= 1000000)) return { error: 'ราคาต้องมากกว่า 0 และไม่เกิน 1,000,000' }
  if (!(Number.isInteger(seats) && seats >= 1 && seats <= 500)) return { error: 'จำนวนที่นั่งต้องเป็นจำนวนเต็ม 1-500' }
  return { data: { flightNo, airline, from, to, departAt: b.departAt, arriveAt: b.arriveAt, price, seats } }
}

export function cleanPassenger(b) {
  const name = isStr(b.name) ? b.name.trim() : ''
  const idNumber = isStr(b.idNumber) ? b.idNumber.trim() : ''
  const phone = isStr(b.phone) ? b.phone.trim() : ''
  if (!name) return { error: 'กรุณากรอกชื่อ-นามสกุลผู้โดยสาร' }
  if (!/^[A-Za-z0-9]{6,20}$/.test(idNumber)) return { error: 'เลขบัตรประชาชน/พาสปอร์ตต้องเป็นตัวอักษรหรือตัวเลข 6-20 ตัว' }
  if (phone && !/^[0-9+\-\s]{9,15}$/.test(phone)) return { error: 'เบอร์โทรศัพท์ไม่ถูกต้อง' }
  return { data: { name, idNumber, phone } }
}

export function cleanRegister(b) {
  const username = isStr(b.username) ? b.username.trim().toLowerCase() : ''
  const password = isStr(b.password) ? b.password : ''
  const name = isStr(b.name) ? b.name.trim() : ''
  if (!/^[a-z0-9_]{3,20}$/.test(username)) return { error: 'Username ต้องเป็น a-z, 0-9 หรือ _ ความยาว 3-20 ตัวอักษร' }
  if (password.length < 6) return { error: 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร' }
  return { data: { username, password, name: name || username } }
}


export function checkBooking({ flight, passenger, seatClass, bookings, userId, current = null, now = Date.now() }) {
  if (!flight) return 'ไม่พบเที่ยวบินที่เลือก'
  if (!passenger || !same(passenger.userId, userId)) return 'กรุณาเลือกผู้โดยสาร'
  if (!CLASS_MULTIPLIER[seatClass]) return 'กรุณาเลือกชั้นโดยสาร'
  if (hasDeparted(flight, now)) return 'เที่ยวบินนี้ออกเดินทางแล้ว'
  const dup = bookings.some(
    (b) => same(b.flightId, flight.id) && same(b.passengerId, passenger.id) && !(current && same(b.id, current.id)),
  )
  if (dup) return 'ผู้โดยสารคนนี้จองเที่ยวบินนี้แล้ว'
  if (!current && bookedCount(flight.id, bookings) >= Number(flight.seats)) return 'ที่นั่งเต็มแล้ว'
  return null
}

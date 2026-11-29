
import { createHash } from 'node:crypto'

export const passwordHash = (username, password) =>
  createHash('sha256')
    .update(`${username.toLowerCase()}:${password}`)
    .digest('hex')

const pad = (n) => String(n).padStart(2, '0')
const TZ = ':00+07:00'

function bangkok(ms) {
  const d = new Date(ms + 7 * 60 * 60 * 1000)

  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}T${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`
}

const FLIGHTS = [
  { flightNo: 'TG211', airline: 'Thai Airways', from: 'BKK', to: 'CNX', day: 7, dep: '08:30', dur: 75, price: 2890, seats: 40 },
  { flightNo: 'FD3101', airline: 'Thai AirAsia', from: 'DMK', to: 'CNX', day: 7, dep: '13:15', dur: 80, price: 1290, seats: 60 },
  { flightNo: 'TG221', airline: 'Thai Airways', from: 'BKK', to: 'HKT', day: 8, dep: '09:45', dur: 85, price: 3190, seats: 45 },
  { flightNo: 'DD7011', airline: 'Nok Air', from: 'DMK', to: 'HDY', day: 8, dep: '17:20', dur: 80, price: 1590, seats: 50 },
  { flightNo: 'SL540', airline: 'Thai Lion Air', from: 'DMK', to: 'HKT', day: 9, dep: '06:10', dur: 90, price: 1490, seats: 5 },
  { flightNo: 'TG232', airline: 'Thai Airways', from: 'CNX', to: 'BKK', day: 10, dep: '19:00', dur: 75, price: 2790, seats: 40 },
  { flightNo: 'FD3414', airline: 'Thai AirAsia', from: 'HDY', to: 'DMK', day: 12, dep: '11:30', dur: 80, price: 1390, seats: 60 },
  { flightNo: 'DD7312', airline: 'Nok Air', from: 'HKT', to: 'DMK', day: 14, dep: '15:45', dur: 85, price: 1690, seats: 50 },
]

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

async function call(base, method, path, body) {
  const response = await fetch(`${base}${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  })

  if (!response.ok) {
    throw new Error(`${method} ${base}${path} -> ${response.status}: ${await response.text()}`)
  }

  return response.json()
}

async function clearResource(base, resource, wait, log) {
  const items = await call(base, 'GET', `/${resource}`)

  for (const item of items) {
    await call(base, 'DELETE', `/${resource}/${item.id}`)
    await wait()
  }

  log(`ล้างข้อมูล ${resource}: ${items.length} รายการ`)
}

export async function seedApi(
  primaryUrl,
  secondUrl,
  { reset = false, delayMs = 250, log = () => {} } = {}
) {
  const primary = primaryUrl.replace(/\/+$/, '')
  const second = secondUrl.replace(/\/+$/, '')

  const wait = () => delayMs
    ? sleep(delayMs)
    : Promise.resolve()

  await Promise.all([
    call(primary, 'GET', '/users'),
    call(primary, 'GET', '/flights'),
    call(second, 'GET', '/passengers'),
    call(second, 'GET', '/bookings'),
  ])

  if (reset) {
    await clearResource(second, 'bookings', wait, log)
    await clearResource(second, 'passengers', wait, log)
    await clearResource(primary, 'flights', wait, log)
    await clearResource(primary, 'users', wait, log)
  }

  const users = await call(primary, 'GET', '/users')

  const accounts = [
    { username: 'admin', name: 'ผู้ดูแลระบบ', role: 'admin', password: 'admin1234' },
    { username: 'demo', name: 'สมชาย ใจดี', role: 'user', password: 'demo1234' },
  ]

  for (const account of accounts) {
    if (!users.some((user) => user.username === account.username)) {
      const created = await call(primary, 'POST', '/users', {
        username: account.username,
        name: account.name,
        role: account.role,
        passwordHash: passwordHash(account.username, account.password),
      })

      users.push(created)
      await wait()
    }
  }

  const demo = users.find((user) => user.username === 'demo')

  if (!demo) throw new Error('ไม่พบบัญชี demo')

  log('ตรวจสอบบัญชีผู้ใช้: demo / demo1234 และ admin / admin1234')

  const flights = await call(primary, 'GET', '/flights')
  const flightMap = {}

  for (const item of FLIGHTS) {
    let flight = flights.find((old) => old.flightNo === item.flightNo)

    if (!flight) {
      const date = bangkok(Date.now() + item.day * 86400000).slice(0, 10)
      const departAt = `${date}T${item.dep}`
      const arriveAt = bangkok(Date.parse(departAt + TZ) + item.dur * 60000)

      flight = await call(primary, 'POST', '/flights', {
        flightNo: item.flightNo,
        airline: item.airline,
        from: item.from,
        to: item.to,
        departAt,
        arriveAt,
        price: item.price,
        seats: item.seats,
      })

      flights.push(flight)
      await wait()
    }

    flightMap[item.flightNo] = flight
  }

  log(`ตรวจสอบเที่ยวบิน: ${FLIGHTS.length} เที่ยว`)

  const passengers = await call(second, 'GET', '/passengers')

  const passengerData = [
    { name: 'สมชาย ใจดี', idNumber: '1100100123456', phone: '0812345678' },
    { name: 'สมหญิง ใจดี', idNumber: '1100100654321', phone: '0898765432' },
  ]

  const passengerMap = {}

  for (const item of passengerData) {
    let passenger = passengers.find((old) => old.idNumber === item.idNumber)

    if (!passenger) {
      passenger = await call(second, 'POST', '/passengers', {
        userId: String(demo.id),
        ...item,
      })

      passengers.push(passenger)
      await wait()
    }

    passengerMap[item.idNumber] = passenger
  }

  log('ตรวจสอบข้อมูลผู้โดยสาร: 2 คน')

  const bookings = await call(second, 'GET', '/bookings')

  const flight = flightMap.TG211
  const passenger = passengerMap['1100100123456']

  if (!bookings.some((booking) => booking.ref === 'SBDEMO01')) {
    await call(second, 'POST', '/bookings', {
      userId: String(demo.id),
      flightId: String(flight.id),
      passengerId: String(passenger.id),
      seatClass: 'economy',
      price: Number(flight.price),
      ref: 'SBDEMO01',
      bookedAt: new Date().toISOString(),
    })

    await wait()
  }

  log('ตรวจสอบการจองตัวอย่าง: 1 รายการ')
}

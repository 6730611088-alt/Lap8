const TZ = ':00+07:00'

export const money = (v) => `${Number(v || 0).toLocaleString('th-TH')} ฿`


export const dateTime = (v) => (v ? String(v).replace('T', ' ') : '-')
export const timeOnly = (v) => (v ? String(v).slice(11, 16) : '-')
export const dateOnly = (v) => (v ? String(v).slice(0, 10) : '-')

export const hasDeparted = (flight) => Date.parse(flight.departAt + TZ) < Date.now()

export function duration(flight) {
  const min = Math.round((Date.parse(flight.arriveAt + TZ) - Date.parse(flight.departAt + TZ)) / 60000)
  const h = Math.floor(min / 60)
  const m = min % 60
  return `${h} ชม. ${m} นาที`
}

export const SEAT_CLASSES = [
  { label: 'ชั้นประหยัด (Economy)', value: 'economy' },
  { label: 'ชั้นธุรกิจ (Business) ราคา x2', value: 'business' },
]
export const seatClassLabel = (v) => (v === 'business' ? 'ชั้นธุรกิจ' : 'ชั้นประหยัด')

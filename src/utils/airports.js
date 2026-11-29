export const AIRPORTS = [
  { code: 'BKK', city: 'กรุงเทพฯ (สุวรรณภูมิ)' },
  { code: 'DMK', city: 'กรุงเทพฯ (ดอนเมือง)' },
  { code: 'CNX', city: 'เชียงใหม่' },
  { code: 'HKT', city: 'ภูเก็ต' },
  { code: 'HDY', city: 'หาดใหญ่' },
  { code: 'KBV', city: 'กระบี่' },
  { code: 'USM', city: 'เกาะสมุย' },
  { code: 'URT', city: 'สุราษฎร์ธานี' },
  { code: 'KKC', city: 'ขอนแก่น' },
  { code: 'UBP', city: 'อุบลราชธานี' },
]

export const airportOptions = AIRPORTS.map((a) => ({ label: `${a.code} - ${a.city}`, value: a.code }))

export function cityOf(code) {
  return AIRPORTS.find((a) => a.code === code)?.city || code
}

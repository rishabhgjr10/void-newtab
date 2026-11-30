// Converts standard time to an editorial word clock string
const ONES = [
  'MIDNIGHT', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE', 'TEN',
  'ELEVEN', 'TWELVE', 'THIRTEEN', 'FOURTEEN', 'FIFTEEN', 'SIXTEEN', 'SEVENTEEN', 'EIGHTEEN', 'NINETEEN'
]

const TENS = ['', '', 'TWENTY', 'THIRTY', 'FORTY', 'FIFTY']

function minuteToWords(m: number): string {
  if (m === 0) return "O'CLOCK"
  if (m < 20) return ONES[m]
  const ten = Math.floor(m / 10)
  const rest = m % 10
  return rest === 0 ? TENS[ten] : `${TENS[ten]} ${ONES[rest]}`
}

export function formatWordClock(date: Date, format24: boolean): string {
  const hours = date.getHours()
  const minutes = date.getMinutes()

  if (format24) {
    const h1 = Math.floor(hours / 10)
    const h2 = hours % 10
    const m1 = Math.floor(minutes / 10)
    const m2 = minutes % 10
    return `${ONES[hours] || `${TENS[h1]} ${ONES[h2]}`} · ${ONES[minutes] || `${TENS[m1]} ${ONES[m2]}`}`
  }

  const h12 = hours % 12 === 0 ? 12 : hours % 12
  const ampm = hours < 12 ? 'AM' : 'PM'
  return `${ONES[h12]} ${minuteToWords(minutes)} ${ampm}`
}

export const DAY_LABELS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']
export const DAY_SHORT = ['M', 'S', 'S', 'R', 'K', 'J', 'S']

export function pad2(n: number): string {
  return String(Math.floor(Math.abs(n))).padStart(2, '0')
}

export function pad3(n: number): string {
  return String(Math.floor(Math.abs(n))).padStart(3, '0')
}

export function splitMs(ms: number) {
  const safe = Math.max(0, Math.floor(ms))
  const totalSeconds = Math.floor(safe / 1000)
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  const centiseconds = Math.floor((safe % 1000) / 10)
  return { hours, minutes, seconds, centiseconds, totalSeconds }
}

export function formatDurationCompact(ms: number, showMs = false): string {
  const { hours, minutes, seconds, centiseconds } = splitMs(ms)
  const core =
    hours > 0
      ? `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`
      : `${pad2(minutes)}:${pad2(seconds)}`
  return showMs ? `${core}.${pad2(centiseconds)}` : core
}

export function formatAlarmTime(hour: number, minute: number, use24Hour: boolean) {
  if (use24Hour) {
    return { text: `${pad2(hour)}:${pad2(minute)}`, period: '' }
  }
  const period = hour >= 12 ? 'PM' : 'AM'
  const h12 = hour % 12 === 0 ? 12 : hour % 12
  return { text: `${pad2(h12)}:${pad2(minute)}`, period }
}

export function formatDaysSummary(days: number[]): string {
  if (days.length === 0) return 'Sekali'
  if (days.length === 7) return 'Setiap hari'
  const sorted = [...days].sort((a, b) => a - b)
  if (sorted.join(',') === '1,2,3,4,5') return 'Sen–Jum'
  if (sorted.join(',') === '0,6') return 'Akhir pekan'
  return sorted.map((d) => DAY_LABELS[d]).join(', ')
}

export function getNextScheduledTimestamp(timeHHMM: string, now = Date.now()): number {
  const [hStr, mStr] = timeHHMM.split(':')
  const h = Number(hStr) || 0
  const m = Number(mStr) || 0
  const d = new Date(now)
  d.setHours(h, m, 0, 0)
  if (d.getTime() <= now) {
    d.setDate(d.getDate() + 1)
  }
  return d.getTime()
}

export function hexToContrastText(hex: string): string {
  const clean = hex.replace('#', '')
  if (clean.length !== 6) return '#09090b'
  const r = parseInt(clean.slice(0, 2), 16)
  const g = parseInt(clean.slice(2, 4), 16)
  const b = parseInt(clean.slice(4, 6), 16)
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return luminance > 0.62 ? '#09090b' : '#ffffff'
}

export function formatClockParts(date: Date, timezone: string | undefined, use24Hour: boolean) {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: !use24Hour,
  })
  const parts = formatter.formatToParts(date)
  const hour = parts.find((p) => p.type === 'hour')?.value ?? '00'
  const minute = parts.find((p) => p.type === 'minute')?.value ?? '00'
  const second = parts.find((p) => p.type === 'second')?.value ?? '00'
  const dayPeriod = parts.find((p) => p.type === 'dayPeriod')?.value ?? ''
  return { hour: hour === '24' ? '00' : hour, minute, second, period: dayPeriod }
}

export function formatDateLong(date: Date, timezone?: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: timezone,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

export function getTimezoneOffsetLabel(timezone: string): string {
  try {
    const now = new Date()
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      timeZoneName: 'shortOffset',
    }).formatToParts(now)
    return parts.find((p) => p.type === 'timeZoneName')?.value ?? ''
  } catch {
    return ''
  }
}

export function requestBrowserNotificationPermission(): Promise<NotificationPermission> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return Promise.resolve('denied')
  }
  if (Notification.permission === 'granted') {
    return Promise.resolve('granted')
  }
  return Notification.requestPermission()
}

export function sendBrowserNotification(title: string, body: string) {
  if (
    typeof window !== 'undefined' &&
    'Notification' in window &&
    Notification.permission === 'granted'
  ) {
    try {
      new Notification(title, {
        body,
        icon: '/favicon.svg',
      })
    } catch {
      // Ignore on unsupported mobile browsers
    }
  }
}

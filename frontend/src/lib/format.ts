import { formatUnits, parseUnits } from 'viem'

export function shortenAddress(address: string, characters = 4): string {
  return `${address.slice(0, characters + 2)}…${address.slice(-characters)}`
}

export function shortenHash(hash: string, characters = 6): string {
  return `${hash.slice(0, characters + 2)}…${hash.slice(-characters)}`
}

export function formatTokenAmount(value: bigint, decimals: number, maximumFractionDigits = 2): string {
  const numeric = Number(formatUnits(value, decimals))

  if (!Number.isFinite(numeric)) {
    return '0'
  }

  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits,
    minimumFractionDigits: 0,
  }).format(numeric)
}

export function parseTokenAmount(input: string, decimals: number): bigint | null {
  const trimmed = input.trim()

  if (trimmed === '') {
    return null
  }

  try {
    const value = parseUnits(trimmed, decimals)
    return value >= 0n ? value : null
  } catch {
    return null
  }
}

export function formatTokenAmountCompact(value: bigint, decimals: number): string {
  const numeric = Number(formatUnits(value, decimals))

  if (!Number.isFinite(numeric)) {
    return '0'
  }

  return new Intl.NumberFormat('en-US', {
    notation: 'compact',
    maximumFractionDigits: 2,
  }).format(numeric)
}

export function formatInteger(value: number | bigint): string {
  return new Intl.NumberFormat('en-US').format(value)
}

export function formatPercent(value: number, maximumFractionDigits = 1): string {
  return new Intl.NumberFormat('en-US', { maximumFractionDigits }).format(value)
}

export function formatDateTime(unixSeconds: number): string {
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(unixSeconds * 1000))
}

export function formatDate(unixSeconds: number): string {
  return new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' }).format(new Date(unixSeconds * 1000))
}

export function formatTime(unixSeconds: number): string {
  return new Intl.DateTimeFormat('en-US', { timeStyle: 'short' }).format(new Date(unixSeconds * 1000))
}

export function formatRelative(unixSeconds: number, now: number): string {
  const delta = unixSeconds - now
  const formatter = new Intl.RelativeTimeFormat('en-US', { numeric: 'auto' })
  const absolute = Math.abs(delta)

  if (absolute < 60) {
    return formatter.format(delta, 'second')
  }

  if (absolute < 3_600) {
    return formatter.format(Math.round(delta / 60), 'minute')
  }

  if (absolute < 86_400) {
    return formatter.format(Math.round(delta / 3_600), 'hour')
  }

  if (absolute < 2_592_000) {
    return formatter.format(Math.round(delta / 86_400), 'day')
  }

  return formatter.format(Math.round(delta / 2_592_000), 'month')
}

export function formatDuration(totalSeconds: number): string {
  const seconds = Math.max(0, Math.floor(totalSeconds))
  const days = Math.floor(seconds / 86_400)
  const hours = Math.floor((seconds % 86_400) / 3_600)
  const minutes = Math.floor((seconds % 3_600) / 60)
  const remainingSeconds = seconds % 60

  if (days > 0) {
    return `${days}d ${String(hours).padStart(2, '0')}h ${String(minutes).padStart(2, '0')}m`
  }

  if (hours > 0) {
    return `${hours}h ${String(minutes).padStart(2, '0')}m ${String(remainingSeconds).padStart(2, '0')}s`
  }

  return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`
}

export function toDateTimeLocal(unixSeconds: number): string {
  const date = new Date(unixSeconds * 1000)
  const offset = date.getTimezoneOffset() * 60_000
  return new Date(date.getTime() - offset).toISOString().slice(0, 16)
}

export function fromDateTimeLocal(value: string): number | null {
  const parsed = new Date(value).getTime()

  if (Number.isNaN(parsed)) {
    return null
  }

  return Math.floor(parsed / 1000)
}

import type { Locale } from './config'
import { NOW } from '@/lib/seed'

const INTL_LOCALE: Record<Locale, string> = { en: 'en-GB', es: 'es-ES' }

export function fmtCurrency(amount: number, locale: Locale): string {
  return new Intl.NumberFormat(INTL_LOCALE[locale], { style: 'currency', currency: 'EUR' }).format(amount)
}

export function fmtDate(dateStr: string, locale: Locale): string {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(dateStr))
}

/**
 * Relative to the frozen demo NOW. Past dates read "3 hours ago"; future ones
 * (an automation's next run, for instance) read "in 3 hours" instead of
 * collapsing into "less than 1 hour ago".
 */
export function fmtRelativeTime(dateStr: string, locale: Locale): string {
  const diff = NOW.getTime() - new Date(dateStr).getTime()
  const future = diff < 0
  const hours = Math.floor(Math.abs(diff) / (1000 * 60 * 60))
  const days = Math.floor(hours / 24)

  let amount: string
  if (locale === 'en') {
    if (days > 1) amount = `${days} days`
    else if (days === 1) amount = '1 day'
    else if (hours > 1) amount = `${hours} hours`
    else if (hours === 1) amount = '1 hour'
    else amount = 'less than 1 hour'
    return future ? `in ${amount}` : `${amount} ago`
  }
  if (days > 1) amount = `${days} días`
  else if (days === 1) amount = '1 día'
  else if (hours > 1) amount = `${hours} horas`
  else if (hours === 1) amount = '1 hora'
  else amount = 'menos de 1 hora'
  return future ? `en ${amount}` : `hace ${amount}`
}

import { SUPPORTED_LANGUAGES } from '@/i18n'

export function getLocaleCode(language = 'en') {
  return SUPPORTED_LANGUAGES[language]?.locale || 'en-US'
}

/**
 * Formats a numeric value using the selected display currency and locale.
 * Per specification, currency selection changes formatting only, not underlying values.
 */
export function formatCurrency(amount, currency = 'USD', language = 'en') {
  const num = Number(amount) || 0
  const locale = getLocaleCode(language)
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currency === 'PKR' ? 'PKR' : 'USD',
      minimumFractionDigits: currency === 'PKR' ? 0 : 2,
      maximumFractionDigits: currency === 'PKR' ? 0 : 2,
    }).format(num)
  } catch {
    const symbol = currency === 'PKR' ? 'Rs ' : '$'
    return `${symbol}${num.toLocaleString()}`
  }
}

export function formatCompactCurrency(amount, currency = 'USD', language = 'en') {
  const num = Number(amount) || 0
  const locale = getLocaleCode(language)
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currency === 'PKR' ? 'PKR' : 'USD',
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(num)
  } catch {
    return formatCurrency(num, currency, language)
  }
}

export function formatNumber(value, language = 'en', options = {}) {
  const num = Number(value) || 0
  const locale = getLocaleCode(language)
  return new Intl.NumberFormat(locale, options).format(num)
}

export function formatPercent(value, language = 'en') {
  const num = Number(value) || 0
  const locale = getLocaleCode(language)
  return new Intl.NumberFormat(locale, {
    style: 'percent',
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(num / 100)
}

export function formatDate(dateInput, language = 'en', style = 'medium') {
  if (!dateInput) return ''
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput)
  if (Number.isNaN(date.getTime())) return String(dateInput)
  const locale = getLocaleCode(language)
  const opts =
    style === 'short'
      ? { month: 'short', day: 'numeric' }
      : style === 'datetime'
        ? { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }
        : { year: 'numeric', month: 'short', day: 'numeric' }
  return new Intl.DateTimeFormat(locale, opts).format(date)
}

export function getStockStatus(stock, reorderLevel) {
  if (stock <= 0) return 'out_of_stock'
  if (stock <= reorderLevel) return 'low_stock'
  return 'in_stock'
}

export function getInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'SS'
}

export function getDateIsoString(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

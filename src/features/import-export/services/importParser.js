import Papa from 'papaparse'
import * as XLSX from 'xlsx'
import { CATEGORIES } from '@/data/categories'

function normalizeKey(key = '') {
  return String(key).trim().toLowerCase().replace(/[\s_-]+/g, '')
}

function normalizeRowKeys(row) {
  const mapped = {}
  for (const [k, v] of Object.entries(row || {})) {
    mapped[normalizeKey(k)] = typeof v === 'string' ? v.trim() : v
  }
  return mapped
}

export async function parseSpreadsheetFile(file) {
  const ext = file.name.split('.').pop()?.toLowerCase()
  if (ext === 'csv') {
    return new Promise((resolve, reject) => {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          if (results.errors?.length && (!results.data || results.data.length === 0)) {
            reject(new Error(results.errors[0].message))
            return
          }
          resolve(results.data || [])
        },
        error: (err) => reject(err),
      })
    })
  }

  if (ext === 'xlsx' || ext === 'xls') {
    const buffer = await file.arrayBuffer()
    const workbook = XLSX.read(buffer, { type: 'array' })
    const firstSheetName = workbook.SheetNames[0]
    if (!firstSheetName) return []
    const sheet = workbook.Sheets[firstSheetName]
    return XLSX.utils.sheet_to_json(sheet, { defval: '' })
  }

  throw new Error('Unsupported file format')
}

export function validateProductImportRows(rawRows, existingProducts) {
  const existingSkus = new Set(existingProducts.map((p) => p.sku.toLowerCase()))
  const seenInFile = new Set()

  const categoryLookup = new Map()
  for (const cat of CATEGORIES) {
    categoryLookup.set(cat.id.toLowerCase(), cat.id)
    categoryLookup.set(cat.name.toLowerCase(), cat.id)
    categoryLookup.set(cat.name.split('&')[0].trim().toLowerCase(), cat.id)
  }

  return rawRows.map((raw, idx) => {
    const rowNumber = idx + 2
    const norm = normalizeRowKeys(raw)
    const errors = []

    const name = String(norm.name || norm.productname || '').trim()
    const sku = String(norm.sku || norm.skucode || '').trim()
    const catRaw = String(norm.category || norm.categoryid || '').trim().toLowerCase()
    const categoryId = categoryLookup.get(catRaw) || ''
    const price = Number(norm.price ?? norm.unitprice)
    const stock = norm.stock === '' || norm.stock === undefined ? 0 : Number(norm.stock)
    const reorderLevel =
      norm.reorderlevel === '' || norm.reorderlevel === undefined ? 10 : Number(norm.reorderlevel)
    const statusRaw = String(norm.status || 'active').trim().toLowerCase()
    const status = ['active', 'draft', 'archived'].includes(statusRaw) ? statusRaw : 'active'
    const description = String(norm.description || '').trim()

    if (name.length < 2) errors.push('Missing/short name')
    if (sku.length < 3) errors.push('Missing/short SKU')
    if (!categoryId) errors.push(`Unknown category "${norm.category || norm.categoryid || ''}"`)
    if (!Number.isFinite(price) || price <= 0) errors.push('Price must be > 0')
    if (!Number.isInteger(stock) || stock < 0) errors.push('Stock must be integer >= 0')
    if (!Number.isInteger(reorderLevel) || reorderLevel < 0) {
      errors.push('Reorder level must be integer >= 0')
    }

    const skuLower = sku.toLowerCase()
    if (sku && seenInFile.has(skuLower)) {
      errors.push('Duplicate SKU within uploaded file')
    } else if (sku) {
      seenInFile.add(skuLower)
    }

    let validationStatus = 'valid'
    if (errors.length > 0) {
      validationStatus = 'invalid'
    } else if (existingSkus.has(skuLower)) {
      validationStatus = 'duplicate'
    }

    return {
      rowNumber,
      raw,
      normalized: {
        name,
        sku,
        categoryId,
        price: Number.isFinite(price) ? Math.round(price * 100) / 100 : 0,
        stock: Number.isInteger(stock) ? stock : 0,
        reorderLevel: Number.isInteger(reorderLevel) ? reorderLevel : 10,
        status,
        description,
      },
      validationStatus,
      errors,
    }
  })
}

export function validateCustomerImportRows(rawRows, existingCustomers) {
  const existingEmails = new Set(existingCustomers.map((c) => c.email.toLowerCase()))
  const seenInFile = new Set()
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

  return rawRows.map((raw, idx) => {
    const rowNumber = idx + 2
    const norm = normalizeRowKeys(raw)
    const errors = []

    const name = String(norm.name || norm.fullname || '').trim()
    const email = String(norm.email || norm.emailaddress || '').trim()
    const phone = String(norm.phone || norm.phonenumber || '').trim()
    const city = String(norm.city || '').trim()
    const country = String(norm.country || '').trim()
    const statusRaw = String(norm.status || 'active').trim().toLowerCase()
    const status = ['active', 'vip', 'inactive'].includes(statusRaw) ? statusRaw : 'active'

    if (name.length < 2) errors.push('Missing/short name')
    if (!emailRegex.test(email)) errors.push('Invalid email format')
    if (phone.length < 5) errors.push('Phone required')
    if (city.length < 2) errors.push('City required')
    if (country.length < 2) errors.push('Country required')

    const emailLower = email.toLowerCase()
    if (email && seenInFile.has(emailLower)) {
      errors.push('Duplicate email within uploaded file')
    } else if (email) {
      seenInFile.add(emailLower)
    }

    let validationStatus = 'valid'
    if (errors.length > 0) {
      validationStatus = 'invalid'
    } else if (existingEmails.has(emailLower)) {
      validationStatus = 'duplicate'
    }

    return {
      rowNumber,
      raw,
      normalized: {
        name,
        email,
        phone,
        city,
        country,
        status,
      },
      validationStatus,
      errors,
    }
  })
}

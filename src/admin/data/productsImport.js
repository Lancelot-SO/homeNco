import { slugify } from './products'

export const maxImportRows = 2000

// Splits CSV text into rows of cells. Handles quoted cells, doubled quotes and line breaks inside quotes.
const parseCsv = (text) => {
  const rows = [[]]
  let cell = ''
  let quoted = false
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index]
    if (quoted) {
      if (char === '"' && text[index + 1] === '"') {
        cell += '"'
        index += 1
      } else if (char === '"') quoted = false
      else cell += char
    } else if (char === '"') quoted = true
    else if (char === ',') {
      rows.at(-1).push(cell)
      cell = ''
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && text[index + 1] === '\n') index += 1
      rows.at(-1).push(cell)
      cell = ''
      rows.push([])
    } else cell += char
  }
  rows.at(-1).push(cell)
  return rows.filter((row) => row.some((value) => value.trim()))
}

const amount = (value) => {
  const number = Number(String(value ?? '').replace(/[^0-9.]/g, ''))
  return Number.isFinite(number) ? number : 0
}

// Reads a products spreadsheet saved as CSV (columns as in the template; the header row picks them out by name).
// Returns { rows: [{ line, name, sku, category, brand, price, wasPrice, stock, status, problem }] } or { error }.
export const readProductsCsv = (text) => {
  const [header, ...lines] = parseCsv(text)
  if (!header) return { error: 'This file is empty.' }
  const column = (word) => header.findIndex((title) => title.trim().toLowerCase().startsWith(word))
  const at = { name: column('name'), sku: column('sku'), category: column('category'), brand: column('brand'), price: column('price'), wasPrice: column('was'), stock: column('stock'), status: column('status') }
  if (at.name < 0 || at.price < 0) return { error: 'We could not find “Name” and “Price” columns. Start from the template.' }
  if (lines.length === 0) return { error: 'This file has a header but no products.' }
  if (lines.length > maxImportRows) return { error: `This file has ${lines.length.toLocaleString('en-GB')} rows. The limit is ${maxImportRows.toLocaleString('en-GB')}.` }
  const read = (line, key) => (at[key] < 0 ? '' : (line[at[key]] ?? '').trim())
  return {
    rows: lines.map((line, index) => {
      const name = read(line, 'name')
      const price = amount(read(line, 'price'))
      return {
        line: index + 2,
        name,
        sku: read(line, 'sku'),
        category: read(line, 'category'),
        brand: read(line, 'brand'),
        price,
        wasPrice: amount(read(line, 'wasPrice')) || undefined,
        stock: Math.round(amount(read(line, 'stock'))),
        status: read(line, 'status').toLowerCase() === 'active' ? 'active' : 'draft',
        problem: !name ? 'missing name' : !price ? 'missing price' : '',
      }
    }),
  }
}

// "2 need attention (missing price)"
export const problemSummary = (rows) => {
  const problems = rows.filter((row) => row.problem)
  if (problems.length === 0) return ''
  const kinds = [...new Set(problems.map((row) => row.problem))].join(', ')
  return `${problems.length} need${problems.length === 1 ? 's' : ''} attention (${kinds})`
}

// A catalogue product from a clean spreadsheet row. `taken` holds ids already in use.
export const productFromRow = (row, storeId, taken) => {
  const base = slugify(row.name) || 'product'
  let id = base
  for (let count = 2; taken.has(id); count += 1) id = `${base}-${count}`
  taken.add(id)
  const sku = row.sku || id.toUpperCase().slice(0, 12)
  return {
    id, storeId, name: row.name, sku, category: row.category || 'Uncategorised', brand: row.brand, price: row.price, wasPrice: row.wasPrice, cost: 0, photos: [], labels: [], status: row.status, sold: 0, lowAt: 5, tags: '', description: '', options: [],
    variants: [{ id, values: [], sku, price: row.price, onHand: row.stock, reserved: 0, target: Math.max(30, row.stock), sold30: 0 }],
  }
}

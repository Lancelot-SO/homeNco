import { available } from './products'

// Stock movements, purchase orders and suppliers for the Inventory screens.

// The admin's "today" in the designs.
export const today = new Date(2026, 10, 28)
const shortDate = (date) => date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
export const todayLabel = shortDate(today)
export const clockLabel = () => new Date().toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true }).replace(' ', '')

export const inventorySorts = [
  { value: 'low', label: 'Lowest stock first' },
  { value: 'high', label: 'Highest stock first' },
  { value: 'name', label: 'Name A–Z' },
]

// How the Adjust stock dialog can change a count, and the reasons offered for each.
export const adjustModes = [
  { id: 'add', label: 'Add stock', verb: 'add', reasons: ['New delivery from supplier', 'Returned in good condition', 'Stock count correction'] },
  { id: 'remove', label: 'Remove', verb: 'remove', reasons: ['Damaged in warehouse', 'Lost or missing', 'Stock count correction'] },
  { id: 'set', label: 'Set exact', verb: 'set to', reasons: ['Stock count correction', 'Opening stock'] },
]

// movement: { id, variantId, date, time, change, after, reason, by, reference }. Newest first.
const wokHistory = [
  { date: '28 Nov', time: '2:05pm', change: 24, after: 28, reason: 'Received from supplier', by: 'Kwabena Asare', reference: 'PO-0912' },
  { date: '28 Nov', time: '1:15pm', change: -1, after: 4, reason: 'Sold', by: 'Website', reference: 'HC-10495' },
  { date: '27 Nov', time: '6:40pm', change: -2, after: 5, reason: 'Sold', by: 'Website', reference: 'HC-10477' },
  { date: '26 Nov', time: '4:10pm', change: 1, after: 7, reason: 'Returned in good condition', by: 'Esi Quaye', reference: 'R-2280' },
  { date: '25 Nov', time: '9:00am', change: -1, after: 6, reason: 'Damaged in warehouse', by: 'Kwabena Asare', reference: 'Note added' },
  { date: '24 Nov', time: '3:30pm', change: -3, after: 7, reason: 'Sold', by: 'WhatsApp order', reference: 'HC-10452' },
].map((movement, index) => ({ ...movement, id: `honeycomb-wok-32-${index}`, variantId: 'honeycomb-wok-32' }))

// The other items get a short run of recent sales that ends at what is on hand now.
const sales = [
  { daysAgo: 1, time: '5:20pm', change: -1, by: 'Website' },
  { daysAgo: 2, time: '11:05am', change: -2, by: 'Website' },
  { daysAgo: 4, time: '3:45pm', change: -1, by: 'WhatsApp order' },
  { daysAgo: 6, time: '10:30am', change: -1, by: 'Website' },
]

export const seedMovements = (rows) => [
  ...wokHistory,
  ...rows
    .filter((row) => row.id !== 'honeycomb-wok-32' && row.variant.sold30 > 0)
    .flatMap((row, rowIndex) => {
      let after = row.variant.onHand
      return sales.map((sale, index) => {
        const movement = { id: `${row.id}-${index}`, variantId: row.id, date: shortDate(new Date(2026, 10, 28 - sale.daysAgo)), time: sale.time, change: sale.change, after, reason: 'Sold', by: sale.by, reference: `HC-${10470 - rowIndex * 4 - index * 7}` }
        after -= sale.change
        return movement
      })
    }),
]

// Sales pace for the Stock history tiles. Suppliers take about ten days, so that is how early to reorder.
const leadDays = 10
export const stockOutlook = (variant) => {
  const perDay = variant.sold30 / 30
  const left = available(variant)
  if (!perDay) return { weekly: 0, runsOut: 'Not selling', reorder: 'No sales in the last 30 days', selling: false }
  const days = left / perDay
  const weeks = Math.floor(days / 7)
  const reorderBy = new Date(today.getTime() + Math.max(0, Math.round(days) - leadDays) * 86400000)
  return {
    weekly: Math.round(perDay * 7),
    runsOut: left === 0 ? 'Out now' : weeks >= 1 ? `~${weeks} week${weeks === 1 ? '' : 's'}` : `~${Math.max(1, Math.round(days))} days`,
    reorder: days <= leadDays ? 'Reorder now' : `Reorder by ${shortDate(reorderBy)}`,
    selling: true,
  }
}

// --- Purchase orders -------------------------------------------------------------------------------------------------

export const poStatuses = {
  transit: { label: 'In transit', tone: 'info' },
  ordered: { label: 'Ordered', tone: 'neutral' },
  received: { label: 'Received', tone: 'success' },
  partial: { label: 'Partial', tone: 'warning' },
}

// items: { name, detail?, ordered, received, variantId? }. `variantId` ties a line to the catalogue so receiving it adds stock.
export const purchaseOrders = [
  { id: 'PO-0915', created: '27 Nov', supplier: 'Guangzhou Homeware Co.', via: 'via Tema port', summary: 'Air fryers ×40, kettles ×60', expected: '12 Dec', note: 'Shipping', total: 38400, status: 'transit', items: [{ name: 'Digital Air Fryer, 5.5L', ordered: 40, received: 0, variantId: 'digital-air-fryer' }, { name: 'Stainless Kettle, 1.7L', ordered: 60, received: 0, variantId: 'stainless-kettle' }] },
  { id: 'PO-0914', created: '25 Nov', supplier: 'Accra Linen Mills', via: 'Kaneshie', summary: 'Linen shirts ×120 (Nev Gray)', expected: '3 Dec', total: 21600, status: 'ordered', items: [{ name: 'Relaxed Linen Shirt', detail: 'Sand / M', ordered: 120, received: 0, variantId: 'relaxed-linen-shirt-sa-m' }] },
  { id: 'PO-0912', created: '18 Nov', supplier: 'Tema Kitchen Supplies', via: 'Tema', summary: 'Honeycomb wok 32cm ×24', expected: '28 Nov', note: 'Received', total: 9840, status: 'received', items: [{ name: 'Honeycomb Stainless Wok', detail: '32cm', ordered: 24, received: 24, variantId: 'honeycomb-wok-32' }] },
  { id: 'PO-0910', created: '12 Nov', supplier: 'Glow Labs Ghana', via: 'East Legon', summary: 'Vitamin C serum ×80 (Miss Keela)', expected: '2 Dec', note: 'Partly received 50/80', total: 12000, status: 'partial', waiting: 17, items: [{ name: 'Vitamin C Brightening Serum', detail: '30ml', ordered: 60, received: 50 }, { name: 'Hydrating Gel Cleanser', detail: '150ml', ordered: 20, received: 0 }] },
]

export const poOrdered = (order) => order.items.reduce((total, item) => total + item.ordered, 0)
export const poReceived = (order) => order.items.reduce((total, item) => total + item.received, 0)

// The first four supply the orders above; the last two are not in the designs.
export const suppliers = [
  { name: 'Guangzhou Homeware Co.', location: 'Guangzhou, via Tema port', contact: '+86 20 5550 0142', supplies: 'Small appliances' },
  { name: 'Accra Linen Mills', location: 'Kaneshie, Accra', contact: '030 255 0118', supplies: 'Linen clothing' },
  { name: 'Tema Kitchen Supplies', location: 'Tema', contact: '030 355 0164', supplies: 'Cookware' },
  { name: 'Glow Labs Ghana', location: 'East Legon, Accra', contact: '024 555 0137', supplies: 'Skincare' },
  { name: 'Kumasi Woodcraft', location: 'Kumasi', contact: '032 255 0190', supplies: 'Utensils and boards' },
  { name: 'Ashanti Basketry', location: 'Bolgatanga', contact: '020 555 0171', supplies: 'Baskets and storage' },
]

export const stockCsvRows = (rows) => [['Product', 'SKU', 'On hand', 'In orders', 'Available', 'Target'], ...rows.map(({ name, sku, variant }) => [name, sku, variant.onHand, variant.reserved, available(variant), variant.target])]

import { orderProducts } from './orders'

// What staff can add to a WhatsApp order. `short` is the name used in the message to the customer.
// The utensil set has no product photo in the admin yet, so it has no `image`.
export const catalog = [
  { ...orderProducts.riceCooker, id: 'rice-cooker', short: 'Rice Cooker' },
  { ...orderProducts.stockpot, id: 'stockpot-28', short: 'Stockpot', options: '28cm', price: 420 },
  { id: 'utensil-set', name: 'Silicone Utensil Set', short: 'Utensil Set', sku: 'HC-UT-0207', options: 'Black', price: 230 },
  { ...orderProducts.airFryer, id: 'air-fryer', short: 'Air Fryer' },
  { ...orderProducts.wok, id: 'wok', short: 'Wok' },
  { ...orderProducts.laundryBasket, id: 'laundry-basket', short: 'Laundry Basket' },
  { ...orderProducts.knifeBlock, id: 'knife-block', short: 'Knife Block' },
  { ...orderProducts.kettle, id: 'kettle', short: 'Kettle' },
]

export const catalogItem = (id) => catalog.find((product) => product.id === id)

export const orderAreas = [
  { value: 'Spintex, Accra', region: 'Greater Accra' },
  { value: 'East Legon, Accra', region: 'Greater Accra' },
  { value: 'Osu, Accra', region: 'Greater Accra' },
  { value: 'Madina, Accra', region: 'Greater Accra' },
  { value: 'Tema', region: 'Greater Accra' },
  { value: 'Kumasi', region: 'Ashanti' },
  { value: 'Takoradi', region: 'Western' },
  { value: 'Ho', region: 'Volta' },
]

// `orderStatus` and `payment` are what the new order starts with.
export const paymentOptions = [
  { id: 'link', title: 'Send MoMo / card link', detail: 'Customer pays on Paystack', orderStatus: 'on-hold', payment: { status: 'awaiting', method: 'Pay link' } },
  { id: 'on-delivery', title: 'Pay on delivery', detail: 'Rider collects cash or MoMo', orderStatus: 'new', payment: { status: 'awaiting', method: 'Pay on delivery' } },
  { id: 'paid', title: 'Already paid', detail: 'Record a transfer reference', orderStatus: 'new', payment: { status: 'paid', method: 'Transfer' } },
]

// The order the design shows being entered; the form opens with it.
export const sampleDraft = {
  phone: '024 900 3321',
  name: 'Nana Ama',
  lines: [
    { id: 'rice-cooker', qty: 1 },
    { id: 'stockpot-28', qty: 1 },
    { id: 'utensil-set', qty: 2 },
  ],
  area: 'Spintex, Accra',
  method: 'same-day',
  address: 'Behind Shell, Spintex Road · GPS GA-110-2287',
  payment: 'link',
  reference: '',
}

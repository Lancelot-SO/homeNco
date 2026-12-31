import { available, stockRows, variantName } from './products'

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

// What the new-order form opens with. Each line is { id: a variant's id, qty }.
export const emptyDraft = { phone: '', name: '', lines: [], area: 'Spintex, Accra', method: 'same-day', address: '', payment: 'link', reference: '' }

// What staff can add to a WhatsApp order: every variant of the store's active products, with what is left to sell.
// `short` is the name used in the message to the customer.
export const orderCatalog = (products, storeId) =>
  stockRows(products.filter((product) => product.storeId === storeId && product.status === 'active')).map(({ product, variant, name }) => ({
    id: variant.id,
    productId: product.uuid,
    name,
    short: product.shortName ?? product.name,
    sku: variant.sku,
    options: variantName(variant),
    price: variant.price,
    image: product.photos[0],
    left: available(variant),
  }))

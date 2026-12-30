import airFryer from '../assets/images/products/air-fryer.png'
import kettle from '../assets/images/products/kettle.png'
import knifeBlock from '../assets/images/products/knife-block.png'
import laundryBasket from '../assets/images/products/laundry-basket.png'
import riceCooker from '../assets/images/products/rice-cooker.png'
import stockpot from '../assets/images/products/stockpot.png'
import wok from '../assets/images/products/wok.png'

// The catalogue the Products and Inventory screens share (held in data/productsStore.js while the admin is open).
//
// product: { id, storeId, name, shortName?, sku, category, brand, price, wasPrice?, cost, photos: [url], labels: [..],
//            status: 'active' | 'draft' | 'archived', sold, lowAt, restockDue?, sizes?, rating?, reviews?,
//            openOrders?, tags, description, options: [{ name, values }], variants }
// variant: { id, values (one per option, in order), sku, price, onHand, reserved, target, sold30, lowAt?, incoming?, waiting? }
// `incoming` is { qty, date } on its way from a supplier; `waiting` counts shoppers on the “Notify me” list.
// `reserved` units sit in paid orders that have not left the warehouse; what can be sold is onHand - reserved.

export const productLabels = ['Bestseller', 'Sale', 'New', 'Local favourite']

export const productStatuses = [
  { value: 'active', label: 'Active', hint: 'Active products are visible on the store.' },
  { value: 'draft', label: 'Draft', hint: 'Drafts are hidden from shoppers until you publish them.' },
  { value: 'archived', label: 'Archived', hint: 'Archived products are hidden but keep their sales history and reviews.' },
]

// What each store sells, for the category and brand pickers. `sub` lists the sub-categories of the Add product form.
export const storeCatalogue = {
  'home-co': {
    noun: 'kitchen',
    skuPrefix: 'HC',
    categories: [
      { name: 'Cookware', sub: ['Woks', 'Frying pans', 'Stockpots', 'Saucepans'] },
      { name: 'Kitchen Appliances', sub: ['Air fryers', 'Blenders', 'Kettles', 'Rice cookers'] },
      { name: 'Kitchen Utensils', sub: ['Utensil sets', 'Knives', 'Boards'] },
      { name: 'Dining', sub: ['Dinner sets', 'Glasses', 'Cutlery'] },
      { name: 'Storage', sub: ['Containers', 'Jars', 'Laundry baskets'] },
    ],
    brands: ['HOME & CO. Essentials', 'HOME & CO. Pro', 'Kenwood', 'Binatone'],
    tip: { title: 'Sizes', text: 'Add each size as a variant with its own stock' },
  },
  'nev-gray': {
    noun: 'clothing',
    skuPrefix: 'NG',
    categories: [
      { name: 'Women', sub: ['Shirts & tops', 'Dresses', 'Trousers', 'Skirts'] },
      { name: 'Men', sub: ['Shirts', 'Trousers', 'Kaftans'] },
      { name: 'Accessories', sub: ['Bags', 'Scarves'] },
    ],
    brands: ['Nev Gray', 'Nev Gray Atelier'],
    tip: { title: 'Sizes', text: 'Add each size and colour as a variant with its own stock' },
  },
  'miss-keela': {
    noun: 'beauty',
    skuPrefix: 'MK',
    categories: [
      { name: 'Skincare', sub: ['Serums', 'Cleansers', 'Moisturisers'] },
      { name: 'Makeup', sub: ['Lips', 'Face', 'Eyes'] },
      { name: 'Hair', sub: ['Oils', 'Shampoo'] },
    ],
    brands: ['Miss Keela', 'Glow Labs'],
    tip: { title: 'Shades', text: 'Add each shade as a variant with its own stock' },
  },
}

export const productSorts = [
  { value: 'best', label: 'Best selling' },
  { value: 'name', label: 'Name A–Z' },
  { value: 'price-low', label: 'Price: low to high' },
  { value: 'price-high', label: 'Price: high to low' },
  { value: 'stock-low', label: 'Lowest stock first' },
]

export const slugify = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

// Every combination of the options' values, e.g. [['Sand', 'XS'], ['Sand', 'S'], …]. A product without options has one variant.
export const optionCombos = (options) => options.filter((option) => option.values.length).reduce((combos, option) => combos.flatMap((combo) => option.values.map((value) => [...combo, value])), [[]])

const code = (value) => value.replace(/[^a-z0-9]/gi, '').slice(0, 2).toUpperCase()
export const variantSku = (sku, values) => [sku, ...values.map(code)].join('-')

const single = (id, stock) => [{ id, values: [], target: 30, reserved: 0, ...stock }]

const homeCo = [
  {
    id: 'honeycomb-wok', name: 'Honeycomb Stainless Wok', shortName: 'Honeycomb Wok', sku: 'HC-CK-0241', category: 'Cookware', price: 680, wasPrice: 820, cost: 410, photos: [wok, stockpot], labels: ['Bestseller'], sold: 1204, rating: 4.6, reviews: 212,
    description: 'Heavy cast iron holds heat evenly, so jollof cooks through without burning at the bottom. Enamel finish, two sturdy handles, easy to clean.',
    options: [{ name: 'Size', values: ['28cm', '32cm', '36cm'] }],
    variants: [
      { id: 'honeycomb-wok-28', values: ['28cm'], sku: 'HC-CK-0241-CO24', onHand: 8, reserved: 0, target: 20, lowAt: 4, sold30: 14 },
      { id: 'honeycomb-wok-32', values: ['32cm'], sku: 'HC-CK-0241-CR24', onHand: 28, reserved: 2, target: 30, sold30: 26 },
      { id: 'honeycomb-wok-36', values: ['36cm'], sku: 'HC-CK-0241-ON24', onHand: 8, reserved: 0, target: 20, lowAt: 4, sold30: 9 },
    ],
  },
  { id: 'digital-air-fryer', name: 'Digital Air Fryer, 5.5L', sku: 'HC-AP-0107', category: 'Kitchen Appliances', price: 1090, wasPrice: 1290, cost: 640, photos: [airFryer], labels: ['Sale'], sold: 876, variants: single('digital-air-fryer', { onHand: 21, reserved: 3, target: 40, sold30: 38 }) },
  { id: 'electric-rice-cooker', name: 'Electric Rice Cooker', sku: 'HC-AP-0133', category: 'Kitchen Appliances', price: 455, cost: 270, photos: [riceCooker], labels: ['Local favourite'], sold: 913, variants: single('electric-rice-cooker', { onHand: 6, reserved: 2, sold30: 31 }) },
  { id: 'laundry-basket', name: 'Laundry Basket, Leather Handles', sku: 'HC-ST-0112', category: 'Storage', price: 210, cost: 95, photos: [laundryBasket], sold: 1033, variants: single('laundry-basket', { onHand: 99, reserved: 3, target: 100, sold30: 44 }) },
  { id: 'knife-block', name: '6-Piece Knife Block', sku: 'HC-UT-0058', category: 'Kitchen Utensils', price: 640, wasPrice: 760, cost: 380, photos: [knifeBlock], labels: ['Sale'], sold: 402, restockDue: '4 Dec', variants: single('knife-block', { onHand: 0, target: 40, waiting: 17, sold30: 22 }) },
  { id: 'stainless-kettle', name: 'Stainless Kettle, 1.7L', sku: 'HC-AP-0151', category: 'Kitchen Appliances', price: 310, cost: 170, photos: [kettle], labels: ['New'], status: 'draft', sold: 0, variants: single('stainless-kettle', { onHand: 27, incoming: { qty: 12, date: '2 Dec' }, sold30: 0 }) },
  {
    id: 'stainless-stockpot', name: 'Stainless Steel Stockpot', sku: 'HC-CK-0242', category: 'Cookware', price: 680, cost: 395, photos: [stockpot], sold: 288, sizes: true,
    options: [{ name: 'Size', values: ['20cm', '24cm', '28cm'] }],
    variants: [
      { id: 'stainless-stockpot-20', values: ['20cm'], sku: 'HC-CK-0242-20', onHand: 3, reserved: 0, target: 20, sold30: 8 },
      { id: 'stainless-stockpot-24', values: ['24cm'], sku: 'HC-CK-0242-24', onHand: 5, reserved: 0, target: 10, lowAt: 2, sold30: 5 },
      { id: 'stainless-stockpot-28', values: ['28cm'], sku: 'HC-CK-0242-28', onHand: 3, reserved: 0, target: 10, lowAt: 2, sold30: 3 },
    ],
  },
  // The rest of the catalogue is not in the designs: it gives the list more than one page.
  { id: 'digital-air-fryer-3l', name: 'Digital Air Fryer, 3.5L', sku: 'HC-AP-0108', category: 'Kitchen Appliances', price: 790, cost: 470, photos: [airFryer], sold: 251, variants: single('digital-air-fryer-3l', { onHand: 14, reserved: 1, sold30: 17 }) },
  { id: 'rice-cooker-large', name: 'Electric Rice Cooker, 2.8L', sku: 'HC-AP-0134', category: 'Kitchen Appliances', price: 540, cost: 320, photos: [riceCooker], sold: 198, variants: single('rice-cooker-large', { onHand: 19, sold30: 12 }) },
  { id: 'gooseneck-kettle', name: 'Gooseneck Kettle, 1.0L', sku: 'HC-AP-0152', category: 'Kitchen Appliances', price: 365, cost: 205, photos: [kettle], labels: ['New'], sold: 64, variants: single('gooseneck-kettle', { onHand: 22, sold30: 15 }) },
  { id: 'table-blender', name: 'Table Blender, 1.5L', sku: 'HC-AP-0160', category: 'Kitchen Appliances', brand: 'Binatone', price: 420, cost: 250, sold: 196, variants: single('table-blender', { onHand: 33, reserved: 2, target: 40, sold30: 24 }) },
  { id: 'stand-mixer', name: 'Stand Mixer, 5L', sku: 'HC-AP-0171', category: 'Kitchen Appliances', brand: 'Kenwood', price: 2350, wasPrice: 2600, cost: 1580, labels: ['Sale'], sold: 58, variants: single('stand-mixer', { onHand: 0, target: 10, waiting: 6, sold30: 4 }), restockDue: '12 Dec' },
  { id: 'non-stick-frying-pan', name: 'Non-Stick Frying Pan, 28cm', sku: 'HC-CK-0250', category: 'Cookware', price: 290, cost: 150, labels: ['Bestseller'], sold: 268, variants: single('non-stick-frying-pan', { onHand: 46, reserved: 4, target: 60, sold30: 41 }) },
  { id: 'saucepan-set', name: '3-Piece Saucepan Set', sku: 'HC-CK-0261', category: 'Cookware', price: 870, cost: 520, sold: 164, variants: single('saucepan-set', { onHand: 12, sold30: 9 }) },
  { id: 'cast-iron-grill-pan', name: 'Cast Iron Grill Pan', sku: 'HC-CK-0266', category: 'Cookware', brand: 'HOME & CO. Pro', price: 480, cost: 285, sold: 133, variants: single('cast-iron-grill-pan', { onHand: 2, target: 20, sold30: 7 }) },
  { id: 'knife-block-4', name: '4-Piece Knife Block', sku: 'HC-UT-0059', category: 'Kitchen Utensils', price: 450, cost: 260, photos: [knifeBlock], sold: 187, variants: single('knife-block-4', { onHand: 17, reserved: 1, sold30: 11 }) },
  { id: 'wooden-utensil-set', name: 'Wooden Utensil Set, 6 Pieces', sku: 'HC-UT-0071', category: 'Kitchen Utensils', price: 165, cost: 70, labels: ['Local favourite'], sold: 241, variants: single('wooden-utensil-set', { onHand: 58, reserved: 2, target: 80, sold30: 36 }) },
  { id: 'chopping-board', name: 'Acacia Chopping Board', sku: 'HC-UT-0080', category: 'Kitchen Utensils', price: 140, cost: 62, sold: 212, variants: single('chopping-board', { onHand: 0, target: 40, waiting: 3, sold30: 19 }), restockDue: '9 Dec' },
  { id: 'dinner-set-12', name: '12-Piece Dinner Set', sku: 'HC-DN-0015', category: 'Dining', price: 720, cost: 430, labels: ['Bestseller'], sold: 236, variants: single('dinner-set-12', { onHand: 24, reserved: 2, sold30: 21 }) },
  { id: 'tumbler-glasses', name: 'Tumbler Glasses, Set of 6', sku: 'HC-DN-0022', category: 'Dining', price: 185, cost: 88, sold: 171, variants: single('tumbler-glasses', { onHand: 41, target: 50, sold30: 18 }) },
  { id: 'cutlery-set-24', name: '24-Piece Cutlery Set', sku: 'HC-DN-0031', category: 'Dining', price: 390, cost: 215, status: 'draft', sold: 0, variants: single('cutlery-set-24', { onHand: 30, sold30: 0 }) },
  { id: 'laundry-basket-rope', name: 'Laundry Basket, Rope Handles', sku: 'HC-ST-0113', category: 'Storage', price: 190, cost: 85, photos: [laundryBasket], sold: 276, variants: single('laundry-basket-rope', { onHand: 37, reserved: 1, target: 50, sold30: 16 }) },
  { id: 'glass-storage-jars', name: 'Glass Storage Jars, Set of 4', sku: 'HC-ST-0120', category: 'Storage', price: 230, cost: 110, sold: 183, variants: single('glass-storage-jars', { onHand: 4, reserved: 1, sold30: 20 }) },
  { id: 'food-containers', name: 'Stackable Food Containers, Set of 8', sku: 'HC-ST-0127', category: 'Storage', price: 160, cost: 72, labels: ['New'], sold: 91, variants: single('food-containers', { onHand: 52, target: 60, sold30: 23 }) },
]

const shirtColours = ['Sand', 'White', 'Black']
const shirtSizes = ['XS', 'S', 'M', 'L', 'XL']
const shirtStock = [3, 8, 12, 9, 2, 0, 5, 7, 6, 4, 5, 9, 11, 10, 5]

const nevGray = [
  {
    id: 'relaxed-linen-shirt', name: 'Relaxed Linen Shirt', sku: 'NG-LS', category: 'Women', subCategory: 'Shirts & tops', price: 420, cost: 180, photos: [null, null, null, null, null], labels: ['New'], sold: 318, rating: 4.7, reviews: 126, openOrders: 3, lowAt: 3, tags: 'linen, new season, workwear',
    options: [
      { name: 'Colour', values: shirtColours },
      { name: 'Size', values: shirtSizes },
    ],
    variants: shirtColours.flatMap((colour, c) =>
      shirtSizes.map((size, s) => ({ id: `relaxed-linen-shirt-${code(colour)}-${size}`.toLowerCase(), values: [colour, size], sku: `NG-LS-${code(colour)}-${size}`, onHand: shirtStock[c * 5 + s], reserved: 0, target: 12, sold30: [2, 3, 4, 3, 1][s] + (c === 0 && s < 2 ? 1 : 0) })),
    ),
  },
  { id: 'abena-kente-wrap-dress', name: 'Abena Kente Wrap Dress', sku: 'NG-DR-0012', category: 'Women', subCategory: 'Dresses', price: 520, cost: 240, labels: ['Bestseller'], sold: 204, variants: single('abena-kente-wrap-dress', { onHand: 14, sold30: 12 }) },
  { id: 'linen-wide-leg-trousers', name: 'Linen Wide-Leg Trousers', sku: 'NG-TR-0004', category: 'Women', subCategory: 'Trousers', price: 380, cost: 165, sold: 147, variants: single('linen-wide-leg-trousers', { onHand: 26, reserved: 1, sold30: 10 }) },
  { id: 'adwoa-midi-skirt', name: 'Adwoa Midi Skirt', sku: 'NG-SK-0007', category: 'Women', subCategory: 'Skirts', price: 310, cost: 130, sold: 96, variants: single('adwoa-midi-skirt', { onHand: 4, sold30: 8 }) },
  { id: 'kofi-linen-kaftan', name: 'Kofi Linen Kaftan', sku: 'NG-KF-0002', category: 'Men', subCategory: 'Kaftans', price: 560, wasPrice: 640, cost: 260, labels: ['Sale'], sold: 88, variants: single('kofi-linen-kaftan', { onHand: 11, sold30: 6 }) },
  { id: 'woven-raffia-tote', name: 'Woven Raffia Tote', sku: 'NG-BG-0001', category: 'Accessories', subCategory: 'Bags', price: 260, cost: 110, status: 'draft', sold: 0, variants: single('woven-raffia-tote', { onHand: 20, sold30: 0 }) },
]

const defaultBrand = { 'home-co': 'HOME & CO. Essentials', 'nev-gray': 'Nev Gray' }

const complete = (storeId) => (product) => ({
  storeId,
  brand: defaultBrand[storeId],
  status: 'active',
  labels: [],
  photos: [],
  options: [],
  lowAt: 5,
  tags: '',
  description: '',
  ...product,
  variants: product.variants.map((variant) => ({ sku: product.sku, price: product.price, ...variant })),
})

// Miss Keela has no products yet: its Products screen is the empty state.
export const seedProducts = [...homeCo.map(complete('home-co')), ...nevGray.map(complete('nev-gray'))]

// --- Reading stock -------------------------------------------------------------------------------------------------

export const available = (variant) => Math.max(0, variant.onHand - variant.reserved)
const sum = (list, pick) => list.reduce((total, entry) => total + pick(entry), 0)

export const productStock = (product) => ({
  onHand: sum(product.variants, (variant) => variant.onHand),
  reserved: sum(product.variants, (variant) => variant.reserved),
  available: sum(product.variants, available),
})

// 'out' | 'low' | 'ok' for one variant, against its own alert level or the product's.
export const stockState = (product, variant) => {
  const left = available(variant)
  return left === 0 ? 'out' : left <= (variant.lowAt ?? product.lowAt) ? 'low' : 'ok'
}

// The pill in the Products list. Stock only matters for products shoppers can see.
export const productStatus = (product) => {
  if (product.status === 'draft') return { key: 'draft', label: 'Draft', tone: 'neutral' }
  if (product.status === 'archived') return { key: 'archived', label: 'Archived', tone: 'neutral' }
  const left = productStock(product).available
  if (left === 0) return { key: 'out', label: 'Out of stock', tone: 'danger' }
  if (left <= product.lowAt) return { key: 'low', label: 'Low stock', tone: 'warning' }
  return { key: 'active', label: 'Active', tone: 'success' }
}

// The muted line under "N in stock".
export const stockNote = (product) => {
  const status = productStatus(product).key
  if (status === 'out' && product.restockDue) return `Restock due ${product.restockDue}`
  if (status === 'low') return 'Low stock'
  const count = product.variants.length
  if (count === 1) return '1 variant'
  return product.sizes ? `${count} sizes` : `across ${count} variants`
}

export const variantName = (variant) => variant.values.join(' / ')
// "Honeycomb Stainless Wok, 32cm": how a variant is named on its own (inventory rows, dialogs).
export const variantTitle = (product, variant) => [product.name, variantName(variant)].filter(Boolean).join(', ')

// One row per thing that is counted in the warehouse.
export const stockRows = (products) => products.flatMap((product) => product.variants.map((variant) => ({ product, variant, id: variant.id, name: variantTitle(product, variant), sku: variant.sku })))

export const findVariant = (products, variantId) => stockRows(products).find((row) => row.id === variantId)

export const productsCsvRows = (products) => [
  ['Name', 'SKU', 'Category', 'Brand', 'Price (GHS)', 'Was price (GHS)', 'Stock', 'Sold', 'Label', 'Status'],
  ...products.map((product) => [product.name, product.sku, product.category, product.brand, product.price, product.wasPrice ?? '', productStock(product).available, product.sold, product.labels.join(' / '), productStatus(product).label]),
]

// The columns Import products reads (see data/productsImport.js).
export const importTemplateRows = [
  ['Name', 'SKU', 'Category', 'Brand', 'Price (GHS)', 'Was price (GHS)', 'Stock', 'Status'],
  ['Honeycomb Stainless Wok', 'HC-CK-0241', 'Cookware', 'HOME & CO. Essentials', 680, 820, 42, 'Active'],
  ['Stainless Kettle, 1.7L', 'HC-AP-0151', 'Kitchen Appliances', 'HOME & CO. Essentials', 310, '', 27, 'Draft'],
]

// "Cookware", "Cookware › Woks", … for a store's category picker; each screen has its own separator.
export const categoryOptions = (storeId, separator) => storeCatalogue[storeId].categories.flatMap((category) => [category.name, ...category.sub.map((sub) => `${category.name}${separator}${sub}`)])
export const categoryValue = (product, separator) => (product.subCategory ? `${product.category}${separator}${product.subCategory}` : product.category)
export const splitCategory = (value, separator) => {
  const [category, subCategory] = value.split(separator)
  return { category, subCategory }
}

// One variant per combination of option values. Variants that already exist keep their stock, price and SKU.
export const buildVariants = ({ id, sku, price }, options, existing = []) =>
  optionCombos(options).map(
    (values) => existing.find((variant) => variant.values.join('|') === values.join('|')) ?? { id: [id, ...values.map(slugify)].join('-'), values, sku: variantSku(sku, values), price, onHand: 0, reserved: 0, target: 20, sold30: 0 },
  )

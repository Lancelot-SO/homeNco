// Categories, collections and reviews: the Products screens that shape how the catalogue is shown to shoppers.

// The Shop menu of each store, in menu order. HOME & CO. is from the designs; the other two stores are not.
export const categoriesByStore = {
  'home-co': [
    { id: 'cookware', name: 'Cookware', sub: 'Woks, Frying pans, Stockpots, Saucepans, Cookware sets', products: 128, visible: true },
    { id: 'kitchen-appliances', name: 'Kitchen appliances', sub: 'Air fryers, Blenders, Kettles, Rice cookers, Mixers', products: 96, visible: true },
    { id: 'utensils-tools', name: 'Utensils & tools', sub: 'Utensil sets, Knives, Boards, Graters', products: 74, visible: true },
    { id: 'dining-tableware', name: 'Dining & tableware', sub: 'Dinner sets, Glasses, Cutlery, Bowls', products: 92, visible: true },
    { id: 'storage-organisation', name: 'Storage & organisation', sub: 'Containers, Jars, Laundry baskets, Shelving', products: 58, visible: true },
    { id: 'gifts-under-300', name: 'Gifts under GHS 300', sub: 'Collection · auto-filled by price', products: 41, visible: false },
  ],
  'nev-gray': [
    { id: 'women', name: 'Women', sub: 'Shirts & tops, Dresses, Trousers, Skirts', products: 68, visible: true },
    { id: 'men', name: 'Men', sub: 'Shirts, Trousers, Kaftans', products: 37, visible: true },
    { id: 'accessories', name: 'Accessories', sub: 'Bags, Scarves', products: 15, visible: true },
    { id: 'the-linen-edit', name: 'The linen edit', sub: 'Collection · material is linen', products: 34, visible: false },
  ],
  'miss-keela': [
    { id: 'skincare', name: 'Skincare', sub: 'Serums, Cleansers, Moisturisers', products: 0, visible: false },
    { id: 'makeup', name: 'Makeup', sub: 'Lips, Face, Eyes', products: 0, visible: false },
    { id: 'hair', name: 'Hair', sub: 'Oils, Shampoo', products: 0, visible: false },
  ],
}

export const collectionTypes = ['Automatic', 'Manual', 'Bundle']
export const collectionStatuses = {
  live: { label: 'Live', tone: 'success' },
  scheduled: { label: 'Scheduled', tone: 'info' },
  draft: { label: 'Draft', tone: 'neutral' },
}

export const collections = [
  { id: 'upgrade-your-kitchen', name: 'Upgrade your kitchen', note: 'Homepage banner', type: 'Automatic', rule: 'Cookware + appliances, rated 4.5+', products: 18, status: 'live' },
  { id: 'new-arrivals', name: 'New Arrivals', note: 'Menu + banner', type: 'Automatic', rule: 'Added in the last 30 days', products: 24, status: 'live' },
  { id: 'kitchen-starter-set', name: 'Full kitchen starter set', note: 'Bundle · save 15%', type: 'Bundle', rule: 'Wok, pan, utensils, stockpot', products: 4, status: 'live' },
  { id: 'wok-frying-pan', name: 'Wok + Frying Pan', note: 'Bundle · save GHS 66', type: 'Bundle', rule: '2 fixed products', products: 2, status: 'live' },
  { id: 'christmas-gifts', name: 'Christmas gifts', note: 'Scheduled 1 Dec', type: 'Manual', rule: 'Hand-picked', products: 32, status: 'scheduled' },
  { id: 'the-linen-edit', name: 'The linen edit', note: 'Nev Gray', type: 'Automatic', rule: 'Material is linen', products: 34, status: 'live' },
]

export const reviewTabs = [
  { id: 'pending', label: 'To approve' },
  { id: 'published', label: 'Published' },
  { id: 'hidden', label: 'Hidden' },
]

// review: { id, name, initials, area, stars, product, date, text, photos (a count), state, reply?, featured? }
// The first four are the designs' approval queue and Efua's is the one the reply dialog shows; the rest are not designed.
export const reviews = [
  { id: 'r-2301', name: 'Ama Mensah', initials: 'AM', area: 'East Legon', stars: 4, product: 'Honeycomb Stainless Wok', date: '27 Nov', text: 'Heats evenly and nothing sticks, even when I fry plantain. Only wish it came with a lid.', photos: 2, state: 'pending' },
  { id: 'r-2300', name: 'Kwabena Asare', initials: 'KA', area: 'Kumasi', stars: 5, product: 'Digital Air Fryer, 5.5L', date: '27 Nov', text: 'Chips in 15 minutes with one spoon of oil. My kids won’t stop asking for it.', photos: 1, state: 'pending' },
  { id: 'r-2299', name: 'Adjoa Mensah', initials: 'AM', area: 'Tema', stars: 2, product: '12-Piece Dinner Set', date: '26 Nov', text: 'Two plates arrived chipped. Customer care replaced them quickly though.', photos: 3, state: 'pending' },
  { id: 'r-2298', name: 'Selorm Ofori', initials: 'SO', area: 'Ho', stars: 5, product: 'Stainless Electric Kettle', date: '26 Nov', text: 'Boils fast and looks smart on the counter.', photos: 0, state: 'pending' },
  { id: 'r-2241', name: 'Efua Boateng', initials: 'EB', area: 'Takoradi', stars: 3, product: 'Honeycomb Stainless Wok', date: '28 Oct', text: 'Solid and easy to clean, but it’s heavier than I expected. Delivery took 4 days to Takoradi.', photos: 0, state: 'published' },
  { id: 'r-2236', name: 'Nana Ama', initials: 'NA', area: 'Spintex', stars: 5, product: 'Electric Rice Cooker', date: '25 Oct', text: 'Perfect rice every time and the keep-warm setting saves me in the evenings.', photos: 1, state: 'published', reply: 'Thank you, Nana Ama. Enjoy every bowl. — Esi, HOME & CO.' },
  { id: 'r-2229', name: 'Yaw Mensah', initials: 'YM', area: 'Tema', stars: 4, product: 'Laundry Basket, Leather Handles', date: '21 Oct', text: 'Looks good in the bedroom and the handles are strong. A bit smaller than the photos suggest.', photos: 0, state: 'published' },
  { id: 'r-2214', name: 'Abena Boateng', initials: 'AB', area: 'Kumasi', stars: 5, product: '6-Piece Knife Block', date: '14 Oct', text: 'Sharp out of the box and the block sits firmly on the counter.', photos: 2, state: 'published', featured: true },
  { id: 'r-2190', name: 'Kwame Boakye', initials: 'KB', area: 'Madina', stars: 1, product: 'Stainless Kettle, 1.7L', date: '2 Oct', text: 'Wrong item sent. This review is about the courier, not the kettle.', photos: 0, state: 'hidden' },
  { id: 'r-2177', name: 'Ama Darko', initials: 'AD', area: 'Osu', stars: 2, product: 'Stainless Steel Stockpot', date: '24 Sep', text: 'Posted twice by mistake, please remove.', photos: 0, state: 'hidden' },
]

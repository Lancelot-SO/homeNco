import cartIcon from '../assets/icons/cart-16.svg'
import tagIcon from '../assets/icons/tag-16.svg'
import userIcon from '../assets/icons/user-16.svg'

// What the top-bar search looks through. `text` is the extra wording a query can match besides the title.
export const searchGroups = [
  {
    label: 'Customers',
    icon: userIcon,
    items: [
      { title: 'Abena Boateng', detail: 'Kumasi · 4 orders · GHS 3,120 spent', to: '/admin/customers/abena-boateng' },
      { title: 'Abena Owusu', detail: 'Tema · 1 order', to: '/admin/customers/abena-owusu' },
      { title: 'Kofi Asante', detail: 'East Legon, Accra · 6 orders · GHS 5,480 spent', to: '/admin/customers/kofi-asante' },
      { title: 'Yaw Mensah', detail: 'Tema · 2 orders', to: '/admin/customers/yaw-mensah' },
      { title: 'Efua Owusu', detail: 'Takoradi · 3 orders', to: '/admin/customers/efua-owusu' },
      { title: 'Nana Ama', detail: 'Spintex, Accra · 2 orders', to: '/admin/customers/nana-ama' },
    ],
  },
  {
    label: 'Orders',
    icon: cartIcon,
    items: [
      { title: 'HC-10496 · Kofi Asante', detail: 'Today, 2:02pm · GHS 1,090', status: 'New', tone: 'highlight', to: '/admin/orders/HC-10496' },
      { title: 'HC-10495 · Abena Boateng', detail: 'Today, 1:15pm · GHS 910', status: 'Packed', tone: 'neutral', to: '/admin/orders/HC-10495' },
      { title: 'HC-10494 · Yaw Mensah', detail: 'Today, 12:40pm · GHS 420', status: 'Awaiting payment', tone: 'warning', to: '/admin/orders/HC-10494' },
      { title: 'HC-10493 · Efua Owusu', detail: 'Today, 11:05am · GHS 640', status: 'Out for delivery', tone: 'info', to: '/admin/orders/HC-10493' },
      { title: 'HC-10492 · Nana Ama', detail: 'Today, 9:30am · GHS 455', status: 'Delivered', tone: 'success', to: '/admin/orders/HC-10492' },
      { title: 'HC-10322 · Abena Boateng', detail: '12 Oct · GHS 455', status: 'Delivered', tone: 'success', to: '/admin/orders/HC-10322' },
    ],
  },
  {
    label: 'Products',
    icon: tagIcon,
    items: [
      { title: 'Abena Kente Wrap Dress', detail: 'Nev Gray · GHS 520 · 14 in stock', to: '/admin/products/abena-kente-wrap-dress' },
      { title: 'Digital Air Fryer, 5.5L', detail: 'HOME & CO. · GHS 1,090 · 22 in stock', to: '/admin/products/digital-air-fryer' },
      { title: 'Honeycomb Wok 32cm', detail: 'HOME & CO. · GHS 620 · 4 in stock', to: '/admin/products/honeycomb-wok' },
      { title: '6-Piece Knife Block', detail: 'HOME & CO. · GHS 640 · 17 in stock', to: '/admin/products/knife-block' },
      { title: 'Electric Rice Cooker', detail: 'HOME & CO. · GHS 455 · 31 in stock', to: '/admin/products/electric-rice-cooker' },
    ],
  },
]

// Up to `limit` matches per group, groups without a match left out.
export const searchAdmin = (query, limit = 3) => {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  if (!words.length) return []
  return searchGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => words.every((word) => `${item.title} ${item.detail}`.toLowerCase().includes(word))).slice(0, limit),
    }))
    .filter((group) => group.items.length)
}

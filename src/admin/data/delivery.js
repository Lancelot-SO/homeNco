// Mock data for the admin's Delivery screens. Prices are in GHS; "today" is Saturday 28 Nov 2026.

export const deliveryStats = [
  { label: 'Out for delivery', value: '9 orders', note: '3 riders on the road', tone: 'success' },
  { label: 'Delivered today', value: '21', note: '↑ 5 vs last Sat', tone: 'success' },
  { label: 'Running late', value: '1 order', note: 'Customer was updated', tone: 'danger' },
  { label: 'Average delivery time', value: '1.6 days', note: 'Nationwide, this month', tone: 'muted' },
]

// The delivery zone the designs show. Its three methods are the first three options shoppers see at checkout.
export const seedZone = {
  name: 'Greater Accra',
  areas: ['East Legon', 'Spintex', 'Osu', 'Airport', 'Madina', 'Adenta', 'Tema', 'Kasoa'],
  pickup: true,
  methods: [
    { id: 'same-day', label: 'Same-day', price: 25, on: true },
    { id: 'standard', label: 'Standard', price: 30, on: true },
    { id: 'express', label: 'Express', price: 45, on: true },
  ],
}

// Options outside the zone. `price: null` means it has not been set up yet.
export const seedExtraOptions = [{ id: 'international', name: 'International shipping', detail: 'Prices in USD · not set up yet', price: null, on: false }]

export const seedFreeOver = 500
export const seedCutoff = '12:00pm'

// "12:00pm" → { hour: 12, minute: 0, period: 'pm' }, or null when it is not a time.
export const parseTime = (text) => {
  const match = /^(\d{1,2})(?::(\d{2}))?\s*(am|pm)$/i.exec(text.trim())
  if (!match) return null
  const hour = Number(match[1])
  const minute = Number(match[2] ?? 0)
  return hour >= 1 && hour <= 12 && minute < 60 ? { hour, minute, period: match[3].toLowerCase() } : null
}
export const formatTime = ({ hour, minute, period }) => `${hour}:${String(minute).padStart(2, '0')}${period}`
// The short form used in sentences: "12pm", "12:30pm".
export const shortTime = ({ hour, minute, period }) => `${hour}${minute ? `:${String(minute).padStart(2, '0')}` : ''}${period}`

// How each zone method reads on the Delivery page and inside the zone dialog.
export const zoneMethodCopy = {
  'same-day': { name: 'Same-day · Accra', detail: (freeOver, cutoff) => `Order before ${cutoff}, Mon–Sat`, time: (cutoff) => `Order by ${cutoff}` },
  standard: { name: 'Standard', detail: (freeOver) => `3–5 working days · free over GHS ${freeOver.toLocaleString('en-GB')}`, time: () => '3–5 days', freeOver: true },
  express: { name: 'Nationwide express', detail: () => '1–2 working days · all 16 regions', time: () => '1–2 days' },
}

// The riders panel on the Delivery page. `tone` is a StatusPill tone.
export const roadToday = [
  { name: 'Yaw Addo', initials: 'YA', detail: 'East Legon, Madina · 4 orders', status: 'On the road', tone: 'info' },
  { name: 'Kwesi Fosu', initials: 'KF', detail: 'Tema, Spintex · 3 orders', status: 'On the road', tone: 'info' },
  { name: 'VDS Courier', initials: 'VC', detail: 'Kumasi, Takoradi · 2 orders', status: '1 late', tone: 'warning' },
  { name: 'Ato Mensah', initials: 'AM', detail: 'Osu, Cantonments · 0 orders', status: 'Available', tone: 'neutral' },
]

export const todaysDeliveries = [
  { id: 'HC-10493', customer: { name: 'Efua Owusu', initials: 'EO', phone: '027 118 9034' }, area: 'Takoradi', gps: 'WS-112-3381', method: 'Express', rider: 'VDS Courier', arrival: 'Today by 6pm', status: 'Running late', tone: 'warning' },
  { id: 'HC-10488', customer: { name: 'Kofi Asante', initials: 'KA', phone: '024 555 0192' }, area: 'East Legon', gps: 'GA-492-7413', method: 'Same-day', rider: 'Yaw Addo', arrival: 'Today by 5pm', status: 'Out for delivery', tone: 'info' },
  { id: 'HC-10486', customer: { name: 'Nana Ama', initials: 'NA', phone: '024 900 3321' }, area: 'Spintex', gps: 'GT-018-2290', method: 'Standard', rider: 'Kwesi Fosu', arrival: 'Today by 4pm', status: 'Out for delivery', tone: 'info' },
  { id: 'HC-10484', customer: { name: 'Ama Darko', initials: 'AD', phone: '026 778 4409' }, area: 'Cape Coast', gps: 'CC-221-0912', method: 'Express', rider: 'VDS Courier', arrival: 'Delivered 11:20am', status: 'Delivered', tone: 'success' },
  { id: 'HC-10495', customer: { name: 'Abena Boateng', initials: 'AB', phone: '020 441 7720' }, area: 'Kumasi', gps: 'AK-039-5521', method: 'Express', rider: null, arrival: 'Tue 1 Dec', status: 'Packed', tone: 'neutral' },
]

export const riderStats = [
  { label: 'Out for delivery', value: '9 orders', note: '3 riders on route', tone: 'muted' },
  { label: 'Delivered today', value: '14', note: '2 failed attempts', tone: 'danger' },
  { label: 'On-time rate (7 days)', value: '96%', note: '↑ 2 pts', tone: 'success' },
  { label: 'Partner couriers', value: '2', note: 'VIP Courier, Speedaf', tone: 'muted' },
]

export const riderStatuses = {
  'on-route': { label: 'On route', tone: 'info' },
  'at-hub': { label: 'At hub', tone: 'neutral' },
  'in-transit': { label: 'In transit', tone: 'warning' },
  off: { label: 'Off', tone: 'neutral' },
}

export const vehicles = ['Motorbike', 'Van', 'Bicycle']

// Riders and partner couriers. `today` and `run` are [main line, muted line?].
export const seedRiders = [
  { id: 'yaw-asante', name: 'Yaw Asante', phone: '024 412 7781', vehicle: 'Motorbike', zone: 'East Legon · Spintex', today: ['6 delivered', '3 on route'], run: ['HC-10496, 10493, 10488', 'Back at hub 2:30pm'], orders: ['HC-10496', 'HC-10493', 'HC-10488'], status: 'on-route' },
  { id: 'ama-darko', name: 'Ama Darko', phone: '055 980 2214', vehicle: 'Motorbike', zone: 'Tema · Community 25', today: ['5 delivered', '1 on route'], run: ['HC-10490', 'Back at hub 1:45pm'], orders: ['HC-10490'], status: 'on-route' },
  { id: 'kofi-ansah', name: 'Kofi Ansah', phone: '020 771 5530', vehicle: 'Van', zone: 'Accra Central · Osu', today: ['3 delivered', '0 on route'], run: ['Next run 3:00pm', '4 orders packed'], orders: [], status: 'at-hub' },
  { id: 'vip-courier', name: 'VIP Courier', partner: 'Kumasi, Takoradi', zone: 'Outside Accra', today: ['2 handed over'], run: ['HC-10495, 10481', 'Arrive tomorrow 10am'], orders: ['HC-10495', 'HC-10481'], status: 'in-transit' },
  { id: 'selorm-ofori', name: 'Selorm Ofori', phone: '026 334 9012', vehicle: 'Motorbike', zone: 'Madina · Adenta', today: ['0'], run: ['Off today'], orders: [], status: 'off' },
]

// Packed orders waiting at the Spintex hub for the 3:00pm run.
export const packedOrders = [
  { id: 'HC-10487', customer: 'Akosua Mensah', area: 'Osu' },
  { id: 'HC-10485', customer: 'Daniel Tetteh', area: 'Accra Central' },
  { id: 'HC-10483', customer: 'Esi Quaye', area: 'Cantonments' },
  { id: 'HC-10482', customer: 'Kojo Lartey', area: 'Osu' },
]

// "HC-10496, 10493, 10488": the prefix once, as the designs write a run.
export const runLabel = (ids) => ids.map((id, index) => (index ? id.replace('HC-', '') : id)).join(', ')

export const waybillRows = (rider) => [['Courier', 'Order', 'Destination', 'Arrival'], ...rider.orders.map((id) => [rider.name, id, rider.partner ?? rider.zone, rider.run[1] ?? ''])]

// Live tracking. Pin and stop positions are in pixels on the 760 × 620 map of the design.
export const mapSize = { width: 760, height: 620 }
export const trackedRiders = [
  { id: 'yaw-asante', name: 'Yaw Asante', initials: 'YA', phone: '024 412 7781', status: 'On route', tone: 'info', place: 'East Legon · Spintex', order: 'HC-10496', job: 'HC-10496 · Kofi Asante', eta: 'Arriving 2:10pm (8 min)', pin: { x: 197, y: 237 }, moving: true },
  { id: 'ama-darko', name: 'Ama Darko', initials: 'AD', phone: '055 980 2214', status: 'Arriving', tone: 'info', place: 'Tema', order: 'HC-10490', job: 'HC-10490 · Ama Darko', eta: 'Arriving 1:45pm (2 min)', pin: { x: 447, y: 357 }, moving: true },
  { id: 'kofi-ansah', name: 'Kofi Ansah', initials: 'KA', phone: '020 771 5530', status: 'At hub', tone: 'neutral', place: 'At Spintex hub', order: null, job: '4 orders packed', eta: 'Leaves 3:00pm', pin: { x: 577, y: 177 }, moving: false },
]
export const mapStops = [
  { x: 266, y: 306 },
  { x: 306, y: 186 },
  { x: 526, y: 426 },
  { x: 386, y: 256 },
]

// "024 412 7781" → "233244127781" for tel: and WhatsApp links.
export const internationalPhone = (phone) => `233${phone.replaceAll(' ', '').replace(/^0/, '')}`

// Failed deliveries. `fix` picks the dialog or link the row's button opens.
export const seedFailedDeliveries = [
  { id: 'HC-10481', date: '27 Nov', customer: 'Joyce Antwi', area: 'Madina', rider: 'Selorm', reason: 'Customer not answering', detail: 'Called 3 times · waited 15 min', attempts: 1, fix: 'reschedule', action: 'Reschedule' },
  { id: 'HC-10476', date: '26 Nov', customer: 'Peter Addo', area: 'Kasoa', rider: 'Yaw', reason: 'Wrong address', detail: 'GPS pointed to old house', attempts: 1, fix: 'address', action: 'Update address' },
  { id: 'HC-10468', date: '25 Nov', customer: 'Abigail Ofori', area: 'Takoradi', rider: 'VIP Courier', reason: 'Courier delay', detail: 'Package held at Takoradi depot', attempts: 2, fix: 'courier', action: 'Contact courier' },
  { id: 'HC-10459', date: '24 Nov', customer: 'Ben Quartey', area: 'Osu', rider: 'Kofi', reason: 'Refused · item damaged', detail: 'Box crushed in transit', attempts: 1, fix: 'return', action: 'Start return' },
]

// The next delivery days after Saturday 28 Nov 2026 (no Sunday deliveries).
export const rescheduleDays = ['Mon 30 Nov', 'Tue 1 Dec', 'Wed 2 Dec', 'Thu 3 Dec', 'Fri 4 Dec', 'Sat 5 Dec']
export const rescheduleWindows = ['Morning, 9am–12pm', 'Afternoon, 12pm–4pm', 'Evening, 4pm–7pm']

// Ghana Post GPS address such as GA-492-7413.
export const isGpsAddress = (text) => /^[A-Z]{2}-\d{3,4}-\d{4}$/.test(text.trim().toUpperCase())

// Who to chase when a partner courier is holding a parcel.
export const courierDesk = { name: 'VIP Courier, Takoradi depot', phone: '031 202 4471' }

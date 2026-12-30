// Riders and courier partners offered in the Assign a rider dialog. `covers` is matched against the customer's area
// to pre-select the one who goes that way. `brief` is the one line the phone sheet has room for.
export const riders = [
  { id: 'yaw-asante', name: 'Yaw Asante', initials: 'YA', zone: 'East Legon · Spintex', load: '3 orders on route', eta: 'Back at hub 2:30pm', brief: 'East Legon · Spintex · 3 on route', covers: ['East Legon', 'Spintex', 'Madina', 'Osu'] },
  { id: 'kojo-mensah', name: 'Kojo Mensah', initials: 'KM', zone: 'Kumasi (partner: VIP Courier)', load: 'Next run 4:00pm', eta: 'Delivers tomorrow 10am', brief: 'VIP Courier · Kumasi · Delivers tomorrow 10am', covers: ['Kumasi', 'Takoradi', 'Ho'] },
  { id: 'ama-darko', name: 'Ama Darko', initials: 'AD', zone: 'Tema · Community 25', load: '1 order on route', eta: 'Back at hub 1:45pm', brief: 'Tema · 1 on route', covers: ['Tema'] },
]

export const defaultRiderNote = 'Call before arriving. Gate code 4471.'

// The rider who covers every one of these orders' areas, else the first on the list.
export const riderFor = (orders) => riders.find((rider) => orders.every((order) => rider.covers.some((place) => order.customer.area.includes(place)))) ?? riders[0]

// The Assign a rider dialog. Riders themselves come from data/ridersStore.js, with today's load from ridersToday().
export const defaultRiderNote = 'Call before arriving.'

// The rider who covers every one of these orders' areas, else the first on the list.
export const riderFor = (riders, orders) => riders.find((rider) => orders.every((order) => rider.covers.some((place) => order.customer.area.toLowerCase().includes(place.toLowerCase())))) ?? riders[0]

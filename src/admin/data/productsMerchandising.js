// Categories, collections and reviews: the Products screens that shape how the catalogue is shown to shoppers.

export const collectionTypes = ['Automatic', 'Manual', 'Bundle']
export const collectionStatuses = {
  live: { label: 'Live', tone: 'success' },
  scheduled: { label: 'Scheduled', tone: 'info' },
  draft: { label: 'Draft', tone: 'neutral' },
}

export const reviewTabs = [
  { id: 'pending', label: 'To approve' },
  { id: 'published', label: 'Published' },
  { id: 'hidden', label: 'Hidden' },
]

// review: { id, name, initials, area, stars, product, date, text, photos (a count), state, reply?, featured? }

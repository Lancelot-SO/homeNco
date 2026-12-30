import cartIcon from '../assets/icons/cart-18.svg'
import packageIcon from '../assets/icons/package-18.svg'
import truckIcon from '../assets/icons/truck-18.svg'
import walletIcon from '../assets/icons/wallet-18.svg'
import cardIcon from '../assets/help/card-18.svg'
import tagIcon from '../assets/help/tag-18.svg'

// Help topics as the design lists them. The guides themselves are sample copy until the real help centre is written:
// each has a title, a short answer and the admin screen it is about.
export const helpTopics = [
  {
    id: 'orders',
    title: 'Orders',
    summary: 'Accept, pack and assign riders',
    icon: cartIcon,
    to: '/admin/orders',
    guides: [
      { title: 'Accept a new order', body: 'Open Orders, find the order under New and choose Accept. The customer gets a WhatsApp confirmation straight away.' },
      { title: 'Pack an order and print the packing slip', body: 'Open the order, choose Print packing slip, then mark it as Packed once the box is sealed.' },
      { title: 'Assign a rider', body: 'From a packed order choose Assign rider and pick who is delivering. The order moves to Out for delivery.' },
      { title: 'Add an order taken on WhatsApp', body: 'Choose Add WhatsApp order on the Orders screen, pick the customer and products, then send the payment link.' },
      { title: 'Put an order on hold', body: 'Open the order and choose Hold. It stays out of the packing list until you release it.' },
      { title: 'Cancel an order', body: 'Open the order and choose Cancel order. Stock goes back on the shelf; refund any payment from the Payments screen.' },
    ],
  },
  {
    id: 'payments',
    title: 'Payments & refunds',
    summary: 'MoMo, cards, payouts',
    icon: walletIcon,
    to: '/admin/payments',
    guides: [
      { title: 'Refund a MoMo payment', body: 'Open the payment under Payments and choose Refund. MoMo refunds reach the customer’s wallet within minutes.' },
      { title: 'Refund a card payment', body: 'Open the payment and choose Refund. Card refunds take 3 to 10 working days to show on the customer’s statement.' },
      { title: 'Why a payment failed', body: 'The status shows the reason, such as a PIN timeout or not enough funds. Ask the customer to try again from their payment link.' },
      { title: 'When payouts reach the bank', body: 'Paystack pays out every working day for the day before. See each payout and its bank reference under Payments.' },
      { title: 'Match a payout to its orders', body: 'Open Reports, then Transactions by store, and export the store’s report for the payout dates.' },
    ],
  },
  {
    id: 'products',
    title: 'Products',
    summary: 'Add products, sizes, photos',
    icon: tagIcon,
    to: '/admin/products',
    guides: [
      { title: 'Add a product', body: 'Choose Add product, give it a name, price, category and at least one photo, then publish.' },
      { title: 'Add sizes and colours', body: 'On the product, add an option such as Size or Colour. Each combination gets its own stock count.' },
      { title: 'Take good product photos', body: 'Use a plain background and daylight. Square photos of at least 1200 pixels look sharp on every phone.' },
      { title: 'Change a price', body: 'Edit the product and save the new price. Orders already placed keep the price the customer paid.' },
      { title: 'Put a product on sale', body: 'Set a compare-at price above the selling price, or create a discount under Discounts.' },
      { title: 'Hide a product without deleting it', body: 'Set the product to Draft. It leaves the website but keeps its history and stock.' },
      { title: 'Organise products into categories', body: 'Pick the category on each product. Categories drive the menus and filters on the website.' },
      { title: 'Import products from a spreadsheet', body: 'Choose Import on the Products screen and upload the CSV template with one row per product.' },
    ],
  },
  {
    id: 'inventory',
    title: 'Inventory',
    summary: 'Stock counts and restocks',
    icon: packageIcon,
    to: '/admin/inventory',
    guides: [
      { title: 'Update a stock count', body: 'Open Inventory, type the counted number beside the product and save. The website updates at once.' },
      { title: 'Get low-stock alerts', body: 'Set a low-stock level on each product. You get a notification when it drops to that number.' },
      { title: 'Record a restock', body: 'Choose Restock on the product and enter how many arrived. The count and the history both update.' },
    ],
  },
  {
    id: 'delivery',
    title: 'Delivery',
    summary: 'Zones, fees and riders',
    icon: truckIcon,
    to: '/admin/delivery',
    guides: [
      { title: 'Set delivery zones and fees', body: 'Under Delivery, add a zone, choose the areas it covers and set its fee and delivery time.' },
      { title: 'Add a rider', body: 'Add the rider’s name and WhatsApp number under Delivery so they can be assigned to orders.' },
      { title: 'Offer free delivery', body: 'Set a free-delivery threshold on a zone, or create a free-delivery discount code.' },
      { title: 'Deliver outside Ghana', body: 'Add an International zone with its own fee. Customers see it at checkout when they choose another country.' },
    ],
  },
  {
    id: 'content',
    title: 'Website content',
    summary: 'Banners and pages',
    icon: cardIcon,
    to: '/admin/content',
    guides: [
      { title: 'Change the homepage banner', body: 'Open Content, choose the banner, swap the photo and text, then publish.' },
      { title: 'Edit a page such as About or Returns', body: 'Open the page under Content, edit the text and publish. Changes go live immediately.' },
      { title: 'Schedule a banner for a sale', body: 'Give the banner a start and end date and it will appear and disappear by itself.' },
      { title: 'Add a notice at the top of the site', body: 'Turn on the announcement bar under Content and type a short message.' },
    ],
  },
]

export const guideCount = (topic) => `${topic.guides.length} guides`

// Guides whose title, answer or topic mention every word typed.
export const searchGuides = (query) => {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  if (words.length === 0) return []
  return helpTopics.flatMap((topic) => topic.guides.filter((guide) => words.every((word) => `${guide.title} ${guide.body} ${topic.title}`.toLowerCase().includes(word))).map((guide) => ({ ...guide, topic })))
}

export const supportHours = 'We reply within 2 working hours, Mon–Sat.'

// How the "Still stuck?" buttons reach the developer. Nothing is sent yet: the form only confirms.
export const supportChannels = {
  whatsapp: { title: 'WhatsApp support', subtitle: 'Tell us what is wrong and we will reply on WhatsApp.', contact: 'WhatsApp number', done: 'Message sent. We will reply on WhatsApp within 2 working hours.' },
  email: { title: 'Email support', subtitle: 'Tell us what is wrong and we will reply by email.', contact: 'Email', done: 'Message sent. We will reply by email within 2 working hours.' },
  call: { title: 'Book a 15-min call', subtitle: 'Pick a time and we will call you on WhatsApp.', contact: 'WhatsApp number' },
}

export const supportSubjects = ['Orders', 'Payments & refunds', 'Products', 'Inventory', 'Delivery', 'Website content', 'Something else']

// The admin's "today" is Saturday 28 Nov 2026; calls are Mon–Sat.
export const callDays = ['Mon 30 Nov', 'Tue 1 Dec', 'Wed 2 Dec', 'Thu 3 Dec', 'Fri 4 Dec', 'Sat 5 Dec']
export const callTimes = ['9:00am', '10:30am', '12:00pm', '2:00pm', '3:30pm', '5:00pm']

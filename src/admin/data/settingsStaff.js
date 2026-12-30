import { invite } from './staff'
import { stores } from './stores'

// Roles a member of staff can be given; the owner is the signed-in admin and cannot be changed here.
export const staffRoles = ['Manager', 'Packer', 'Rider']

export const roleTones = { Owner: 'highlight', Manager: 'info', Packer: 'neutral', Rider: 'neutral' }

export const allStores = 'all'
export const storeChoices = [{ value: allStores, label: 'All stores' }, ...stores.map((store) => ({ value: store.id, label: store.name }))]
export const storeLabel = (value) => storeChoices.find((choice) => choice.value === value)?.label ?? 'All stores'

// The team under the owner. `contact` is the email or phone the invite went to; `invited` means not accepted yet.
export const seedStaff = [
  { id: 'esi', name: 'Esi Quaye', contact: 'esi@homeandco.com.gh', role: 'Manager', stores: allStores, lastActive: '12 min ago' },
  { id: 'kwabena', name: 'Kwabena Asare', contact: '024 771 3302', role: 'Packer', stores: 'home-co', lastActive: '1 h ago' },
  { id: 'yaw', name: 'Yaw Asante', contact: '', role: 'Rider', stores: 'home-co', lastActive: 'On route' },
  { id: 'adwoa', name: 'Adwoa Mensah', contact: invite.email, role: invite.role, stores: 'miss-keela', lastActive: '', invited: true },
]

// What each role can do: true, false, or a limit to show instead of the tick.
export const permissionRoles = ['Owner', 'Manager', 'Packer', 'Rider']
export const permissions = [
  { name: 'View and process orders', Owner: true, Manager: true, Packer: true, Rider: false },
  { name: 'Add and edit products', Owner: true, Manager: true, Packer: false, Rider: false },
  { name: 'See payments and payouts', Owner: true, Manager: true, Packer: false, Rider: false },
  { name: 'Issue refunds', Owner: true, Manager: '≤ GHS 500', Packer: false, Rider: false },
  { name: 'Change settings and staff', Owner: true, Manager: false, Packer: false, Rider: false },
  { name: 'Update delivery status', Owner: true, Manager: true, Packer: true, Rider: true },
]

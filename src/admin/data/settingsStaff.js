import { stores } from './stores'

export const allStores = 'all'

// Roles a member of staff can be given; the owner is the signed-in admin and cannot be changed here.
export const staffRoles = ['Manager', 'Packer', 'Rider']
// The access level behind each role (the database knows owner, manager and staff).
export const roleAccess = { Owner: 'owner', Manager: 'manager', Packer: 'staff', Rider: 'staff' }
const accessTitles = { owner: 'Owner', manager: 'Manager', staff: 'Packer' }

// Rows of the team table, from the database's staff and staff_invites records.
// `stores` is one store id or 'all' (the screens offer one store or all of them).
export const toMember = (row) => ({
  id: row.user_id,
  name: row.full_name,
  contact: row.email || row.phone || '',
  role: row.job_title || accessTitles[row.role],
  stores: row.store_ids?.[0] ?? allStores,
  lastActive: '',
  owner: row.role === 'owner',
})
export const toInvite = (row) => ({
  id: row.id,
  name: row.full_name || row.email,
  contact: row.email,
  role: row.job_title || accessTitles[row.role],
  stores: row.store_ids?.[0] ?? allStores,
  lastActive: '',
  invited: true,
  expired: new Date(row.created_at).getTime() < Date.now() - 7 * 24 * 60 * 60 * 1000,
})
export const storeIdsOf = (value) => (value === allStores ? null : [value])

export const roleTones = { Owner: 'highlight', Manager: 'info', Packer: 'neutral', Rider: 'neutral' }

export const storeChoices = [{ value: allStores, label: 'All stores' }, ...stores.map((store) => ({ value: store.id, label: store.name }))]
export const storeLabel = (value) => storeChoices.find((choice) => choice.value === value)?.label ?? 'All stores'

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

// Go-live checklist for a store that is not live yet (Miss Keela in the designs).
// `action.kind` is 'link' (opens the screen that owns the step) or 'upload' / 'complete' (done on this page).
export const setupSteps = [
  { id: 'details', title: 'Add store details', detail: 'Name, logo, WhatsApp number', done: true, action: { label: 'Edit', kind: 'link', to: '/admin/settings' } },
  { id: 'payments', title: 'Connect payments', detail: 'Paystack live · MoMo and cards on', done: true, action: { label: 'View', kind: 'link', to: '/admin/settings/payments' } },
  { id: 'delivery', title: 'Set delivery zones', detail: 'Greater Accra, Kumasi, Takoradi', done: true, action: { label: 'Edit', kind: 'link', to: '/admin/delivery' } },
  { id: 'products', title: 'Add your first 10 products', detail: '74 products added', done: true, to: '/admin/products', action: { label: 'View', kind: 'link', to: '/admin/products' } },
  { id: 'shade-guide', title: 'Add shade guide page', detail: 'Help customers choose foundation', done: false, action: { label: 'Start', kind: 'link', to: '/admin/content/pages' } },
  { id: 'banner', title: 'Upload a homepage banner', detail: 'Recommended 1440 × 600', done: false, required: true, action: { label: 'Upload', kind: 'upload' }, doneDetail: 'Banner uploaded' },
  { id: 'test-order', title: 'Place a test order', detail: 'Try checkout with GHS 1 MoMo payment', done: false, required: true, action: { label: 'Start', kind: 'complete' }, doneDetail: 'Test order placed' },
]

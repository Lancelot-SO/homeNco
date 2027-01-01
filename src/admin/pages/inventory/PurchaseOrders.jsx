import { useCallback, useEffect, useState } from 'react'
import plusIcon from '../../assets/icons/plus-white-16.svg'
import Button from '../../components/Button'
import Checkbox from '../../components/Checkbox'
import Field from '../../components/Field'
import Modal, { ModalActions } from '../../components/Modal'
import PageHeader from '../../components/PageHeader'
import SelectField from '../../components/SelectField'
import StatusPill from '../../components/StatusPill'
import Breadcrumb from '../../components/products/Breadcrumb'
import PillTabs from '../../components/products/PillTabs'
import { card, focusRing } from '../../components/styles'
import { table } from '../../components/table'
import { poOrdered, poReceived, poStatuses, todayLabel } from '../../data/inventory'
import { formatGhs } from '../../data/orders'
import { findVariant, stockRows } from '../../data/products'
import { addPurchaseOrder, addSupplier, loadPurchasing, saveReceived } from '../../data/purchasing'
import { useCatalogue } from '../../data/productsStore'
import { useAdmin } from '../../session/admin'

const smallInput = 'w-[60px] rounded-[10px] border bg-white px-2.5 py-2 text-[13px] font-medium text-[#111] outline-none focus:border-brand'

// Count in what arrived against one purchase order. `onReceive(counts, { updateStock, note })` gets units per line.
function ReceiveModal({ order, onReceive, onClose }) {
  const [typed, setTyped] = useState(order.items.map((item) => String(item.ordered - item.received)))
  const [updateStock, setUpdateStock] = useState(true)
  const [note, setNote] = useState('')

  const invalid = (text, item) => !/^\d+$/.test(text.trim()) || Number(text) > item.ordered - item.received
  const anyInvalid = order.items.some((item, index) => invalid(typed[index], item))
  const total = anyInvalid ? 0 : typed.reduce((sum, text) => sum + Number(text), 0)

  const submit = (event) => {
    event.preventDefault()
    if (total > 0) onReceive(typed.map(Number), { updateStock, note: note.trim() })
  }

  return (
    <Modal title={`Receive ${order.id}`} subtitle={`${order.supplier} · ${poReceived(order)} of ${poOrdered(order)} already received`} onClose={onClose} width="max-w-[600px]">
      <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
        <div className="relative overflow-x-auto rounded-[12px] border border-line">
          <table className="w-full min-w-[420px] table-fixed border-collapse">
            <colgroup>
              <col />
              <col className="w-[96px]" />
              <col className="w-[106px]" />
              <col className="w-[110px]" />
            </colgroup>
            <thead>
              <tr className="bg-[#f5f5f5] text-[11px] text-[#6b6b6b]">
                <th scope="col" className="py-3 pr-4 pl-5 text-left font-semibold">Item</th>
                <th scope="col" className="py-3 pr-4 text-right font-semibold">Ordered</th>
                <th scope="col" className="py-3 pr-4 text-right font-semibold">Received</th>
                <th scope="col" className="py-3 pr-5 text-left font-semibold">Now</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item, index) => (
                <tr key={item.name} className="border-t border-line">
                  <td className="py-[14px] pr-4 pl-5">
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <span className="truncate text-[14px] font-semibold text-[#111]">{item.name}</span>
                      {item.detail && <span className="truncate text-[12px] text-[#6b6b6b]">{item.detail}</span>}
                    </div>
                  </td>
                  <td className="py-[14px] pr-4 text-right text-[14px] text-[#111]">{item.ordered}</td>
                  <td className="py-[14px] pr-4 text-right text-[14px] text-[#111]">{item.received}</td>
                  <td className="py-[14px] pr-5">
                    <input
                      inputMode="numeric"
                      value={typed[index]}
                      onChange={(event) => setTyped(typed.map((text, position) => (position === index ? event.target.value : text)))}
                      disabled={item.received >= item.ordered}
                      aria-label={`${item.name} received now`}
                      aria-invalid={invalid(typed[index], item) || undefined}
                      className={`${smallInput} disabled:bg-[#f6f5f3] disabled:text-[#4a4a4a] ${invalid(typed[index], item) ? 'border-[#b42318]' : 'border-line'}`}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {anyInvalid && (
          <p role="alert" className="-mt-2 text-[12px] font-medium text-[#b42318]">
            Enter whole numbers, no more than what is still to arrive.
          </p>
        )}
        <Checkbox size="sm" checked={updateStock} onChange={setUpdateStock} className="self-start">
          {order.waiting ? `Update stock and notify ${order.waiting} customers waiting for these` : 'Update stock for these items'}
        </Checkbox>
        <Field label="Note" value={note} onChange={(event) => setNote(event.target.value)} placeholder="2 cleanser bottles dented, set aside for return" autoComplete="off" inputClassName="rounded-[12px]" />
        <ModalActions>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={total === 0}>
            {total === 0 ? 'Receive items' : `Receive ${total} item${total === 1 ? '' : 's'}`}
          </Button>
        </ModalActions>
      </form>
    </Modal>
  )
}

function SupplierModal({ taken, onSave, onClose }) {
  const [values, setValues] = useState({ name: '', location: '', contact: '', supplies: '' })
  const [errors, setErrors] = useState({})
  const set = (key) => (event) => setValues({ ...values, [key]: event.target.value })

  const submit = (event) => {
    event.preventDefault()
    const found = {}
    const name = values.name.trim()
    if (!name) found.name = 'Enter the supplier’s name.'
    else if (taken.some((entry) => entry.toLowerCase() === name.toLowerCase())) found.name = 'This supplier is already on your list.'
    if (!values.location.trim()) found.location = 'Enter where they are based.'
    if (values.contact.trim() && values.contact.replace(/\D/g, '').length < 9) found.contact = 'Enter a full phone number.'
    setErrors(found)
    if (Object.keys(found).length === 0) onSave({ name, location: values.location.trim(), contact: values.contact.trim(), supplies: values.supplies.trim() })
  }

  return (
    <Modal title="Add supplier" subtitle="Someone you buy stock from." onClose={onClose} width="max-w-[480px]">
      <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
        <Field label="Supplier name" value={values.name} onChange={set('name')} error={errors.name} placeholder="Tema Kitchen Supplies" autoComplete="off" />
        <Field label="Location" value={values.location} onChange={set('location')} error={errors.location} placeholder="Tema" autoComplete="off" />
        <Field label="Phone" type="tel" value={values.contact} onChange={set('contact')} error={errors.contact} placeholder="030 355 0164" autoComplete="off" />
        <Field label="What they supply" value={values.supplies} onChange={set('supplies')} placeholder="Cookware" autoComplete="off" />
        <ModalActions>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Add supplier</Button>
        </ModalActions>
      </form>
    </Modal>
  )
}

const notListed = 'other'

// `stock` is the store's catalogue as [{ id, name }]: an order for one of those adds to its stock when it is received.
function NewOrderModal({ suppliers, stock, onSave, onClose }) {
  const [supplier, setSupplier] = useState(suppliers[0].name)
  const [variantId, setVariantId] = useState(stock[0]?.id ?? notListed)
  const [values, setValues] = useState({ item: '', quantity: '', expected: '', total: '' })
  const [errors, setErrors] = useState({})
  const set = (key) => (event) => setValues({ ...values, [key]: event.target.value })

  const submit = (event) => {
    event.preventDefault()
    const found = {}
    const picked = stock.find((row) => row.id === variantId)
    if (!picked && !values.item.trim()) found.item = 'Say what you are ordering.'
    if (!/^\d+$/.test(values.quantity.trim()) || Number(values.quantity) === 0) found.quantity = 'Enter a whole number above 0.'
    if (!values.expected.trim()) found.expected = 'Enter when it should arrive, such as 12 Dec.'
    if (!/^\d+(\.\d{1,2})?$/.test(values.total.trim()) || Number(values.total) === 0) found.total = 'Enter the order total in GHS.'
    setErrors(found)
    if (Object.keys(found).length === 0) onSave({ supplier, variantId: picked?.id, item: picked?.name ?? values.item.trim(), quantity: Number(values.quantity), expected: values.expected.trim(), total: Number(values.total) })
  }

  return (
    <Modal title="New purchase order" subtitle="Record what you’ve ordered so you know when it arrives." onClose={onClose} width="max-w-[520px]">
      <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
        <SelectField label="Supplier" value={supplier} onChange={setSupplier} options={suppliers.map((entry) => entry.name)} />
        <SelectField label="Product" value={variantId} onChange={setVariantId} options={[...stock.map((row) => ({ value: row.id, label: row.name })), { value: notListed, label: 'Something not in the catalogue' }]} />
        <div className={`grid items-start gap-4 ${variantId === notListed ? 'sm:grid-cols-[1fr_120px]' : ''}`}>
          {variantId === notListed && <Field label="Item" value={values.item} onChange={set('item')} error={errors.item} placeholder="Honeycomb wok 32cm" autoComplete="off" />}
          <Field label="Quantity" inputMode="numeric" value={values.quantity} onChange={set('quantity')} error={errors.quantity} placeholder="24" autoComplete="off" />
        </div>
        <div className="grid items-start gap-4 sm:grid-cols-2">
          <Field label="Expected" value={values.expected} onChange={set('expected')} error={errors.expected} placeholder="12 Dec" autoComplete="off" />
          <Field label="Total (GHS)" inputMode="decimal" value={values.total} onChange={set('total')} error={errors.total} placeholder="9840" autoComplete="off" />
        </div>
        <ModalActions>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Create purchase order</Button>
        </ModalActions>
      </form>
    </Modal>
  )
}

function PurchaseOrders() {
  const { user, storeId } = useAdmin()
  const { products, setStock } = useCatalogue()
  const [tab, setTab] = useState('orders')
  const [orders, setOrders] = useState([])
  const [suppliers, setSuppliers] = useState([])
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState('')
  // null, 'supplier', 'order', or { receive: <PO id> }.
  const [dialog, setDialog] = useState(null)
  const [notice, setNotice] = useState('')

  const show = useCallback((result) => {
    if (result.error) return setFailed('Purchase orders couldn’t be loaded. Check your connection and reload the page.')
    setOrders(result.orders)
    setSuppliers(result.suppliers)
    return setLoaded(true)
  }, [])
  useEffect(() => {
    loadPurchasing().then(show)
  }, [show])
  // Says `message` once a change is stored, then reads everything again; a refused change is said in red.
  const afterSave = (result, message) => {
    setFailed(result.error ? 'That change couldn’t be saved. Check your connection and try again.' : '')
    setNotice(result.error ? '' : message)
    return loadPurchasing().then(show)
  }

  const receiving = dialog?.receive && orders.find((order) => order.id === dialog.receive)
  const openOrders = (name) => orders.filter((order) => order.supplier === name && order.status !== 'received').length

  const receive = (order, counts, { updateStock, note }) => {
    const items = order.items.map((item, index) => ({ ...item, received: item.received + counts[index] }))
    if (updateStock)
      order.items.forEach((item, index) => {
        const row = item.variantId && findVariant(products, item.variantId)
        if (row && counts[index] > 0) setStock(row.id, row.variant.onHand + counts[index], { reason: 'Received from supplier', by: user.name, reference: order.id })
      })
    const next = { ...order, items }
    const done = poReceived(next) === poOrdered(next)
    const saved = { ...next, status: done ? 'received' : 'partial', expected: done ? todayLabel : order.expected, note: done ? 'Received' : `Partly received ${poReceived(next)}/${poOrdered(next)}`, receivedNote: note }
    setOrders(orders.map((entry) => (entry.id === order.id ? saved : entry)))
    const arrived = counts.reduce((sum, value) => sum + value, 0)
    saveReceived(saved).then((result) => afterSave(result, `${arrived} item${arrived === 1 ? '' : 's'} received on ${order.id}.${note ? ` Note saved: ${note}` : ''}`))
    setDialog(null)
  }

  const createOrder = ({ supplier, variantId, item, quantity, expected, total }) => {
    addPurchaseOrder({ supplierId: suppliers.find((entry) => entry.name === supplier).id, storeId, summary: `${item} ×${quantity}`, total, expected, items: [{ name: item, ordered: quantity, received: 0, ...(variantId ? { variantId } : {}) }] }).then((result) =>
      afterSave(result, `${result.number} created for ${supplier}.`),
    )
    setTab('orders')
    setDialog(null)
  }

  return (
    <>
      <Breadcrumb to="/admin/inventory" parent="Inventory">
        Purchase orders
      </Breadcrumb>
      <PageHeader
        title="Suppliers & purchase orders"
        actions={
          <>
            <Button variant="secondary" onClick={() => setDialog('supplier')}>
              Add supplier
            </Button>
            <Button
              icon={plusIcon}
              onClick={() => {
                // An order needs someone to order from.
                if (!suppliers.length) setNotice('Add a supplier first, then create the purchase order.')
                setDialog(suppliers.length ? 'order' : 'supplier')
              }}
            >
              New purchase order
            </Button>
          </>
        }
      >
        Track what you’ve ordered and when it arrives.
      </PageHeader>
      <PillTabs
        label="Show"
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'orders', label: 'Purchase orders' },
          { id: 'suppliers', label: `Suppliers (${suppliers.length})` },
        ]}
      />
      <p role="status" className={notice ? '-my-2 text-[13px] font-medium text-[#027a48]' : 'sr-only'}>
        {notice}
      </p>
      {failed && (
        <p role="alert" className="-my-2 text-[13px] font-medium text-[#b42318]">
          {failed}
        </p>
      )}
      <div className={`${card} overflow-hidden`}>
        <div className="relative overflow-x-auto">
          {tab === 'orders' ? (
            <table className={`${table.table} min-w-[980px]`}>
              <colgroup>
                <col />
                <col className="w-[236px]" />
                <col className="w-[236px]" />
                <col className="w-[146px]" />
                <col className="w-[136px]" />
                <col className="w-[150px]" />
              </colgroup>
              <thead>
                <tr className={table.headRow}>
                  <th scope="col" className={`${table.headCell} pr-4 pl-5`}>PO</th>
                  <th scope="col" className={`${table.headCell} pr-4`}>Supplier</th>
                  <th scope="col" className={`${table.headCell} pr-4`}>Items</th>
                  <th scope="col" className={`${table.headCell} pr-4`}>Expected</th>
                  <th scope="col" className={`${table.headCell} pr-4 text-right`}>Total</th>
                  <th scope="col" className={`${table.headCell} pr-5`}>Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => {
                  const status = poStatuses[order.status]
                  return (
                    <tr key={order.id} className={`${table.row} last:border-b-0`}>
                      <td className="py-[14px] pr-4 pl-5">
                        <div className="flex flex-col items-start gap-0.5">
                          {order.status === 'received' ? (
                            <span className={table.strong}>{order.id}</span>
                          ) : (
                            <button type="button" onClick={() => setDialog({ receive: order.id })} aria-label={`Receive stock for ${order.id}`} className={`${table.strong} rounded-[4px] after:absolute after:inset-0 ${focusRing}`}>
                              {order.id}
                            </button>
                          )}
                          <span className={table.sub}>Created {order.created}</span>
                        </div>
                      </td>
                      <td className="py-[14px] pr-4">
                        <div className="flex min-w-0 flex-col gap-0.5">
                          <span className="truncate text-[14px] text-[#1f1d1a]">{order.supplier}</span>
                          <span className={table.sub}>{order.via}</span>
                        </div>
                      </td>
                      <td className={`${table.cell} truncate pr-4`}>{order.summary}</td>
                      <td className="py-[14px] pr-4">
                        <div className="flex min-w-0 flex-col gap-0.5">
                          <span className="text-[14px] text-[#1f1d1a]">{order.expected}</span>
                          {order.note && <span className={table.sub}>{order.note}</span>}
                        </div>
                      </td>
                      <td className={`${table.cell} pr-4 text-right whitespace-nowrap`}>{formatGhs(order.total)}</td>
                      <td className="py-[14px] pr-5">
                        <StatusPill tone={status.tone}>{status.label}</StatusPill>
                      </td>
                    </tr>
                  )
                })}
                {orders.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-5 py-10 text-center text-[14px] text-[#5b5853]">
                      {loaded ? 'No purchase orders yet.' : 'Loading…'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          ) : (
            <table className={`${table.table} min-w-[860px]`}>
              <colgroup>
                <col />
                <col className="w-[240px]" />
                <col className="w-[180px]" />
                <col className="w-[200px]" />
                <col className="w-[120px]" />
              </colgroup>
              <thead>
                <tr className={table.headRow}>
                  <th scope="col" className={`${table.headCell} pr-4 pl-5`}>Supplier</th>
                  <th scope="col" className={`${table.headCell} pr-4`}>Location</th>
                  <th scope="col" className={`${table.headCell} pr-4`}>Phone</th>
                  <th scope="col" className={`${table.headCell} pr-4`}>Supplies</th>
                  <th scope="col" className={`${table.headCell} pr-5 text-right`}>Open orders</th>
                </tr>
              </thead>
              <tbody>
                {suppliers.map((supplier) => (
                  <tr key={supplier.name} className={`${table.row} last:border-b-0`}>
                    <td className={`${table.cell} truncate pr-4 pl-5 font-semibold`}>{supplier.name}</td>
                    <td className={`${table.cell} truncate pr-4`}>{supplier.location}</td>
                    <td className={`${table.cell} pr-4 whitespace-nowrap`}>{supplier.contact || '—'}</td>
                    <td className={`${table.cell} truncate pr-4`}>{supplier.supplies || '—'}</td>
                    <td className={`${table.cell} pr-5 text-right`}>{openOrders(supplier.name)}</td>
                  </tr>
                ))}
                {suppliers.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-5 py-10 text-center text-[14px] text-[#5b5853]">
                      {loaded ? 'No suppliers yet. Add the people you buy stock from.' : 'Loading…'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
      {receiving && <ReceiveModal key={receiving.id} order={receiving} onClose={() => setDialog(null)} onReceive={(counts, options) => receive(receiving, counts, options)} />}
      {dialog === 'supplier' && (
        <SupplierModal
          taken={suppliers.map((supplier) => supplier.name)}
          onClose={() => setDialog(null)}
          onSave={(supplier) => {
            addSupplier(supplier).then((result) => afterSave(result, `${supplier.name} added to your suppliers.`))
            setTab('suppliers')
            setDialog(null)
          }}
        />
      )}
      {dialog === 'order' && <NewOrderModal suppliers={suppliers} stock={stockRows(products.filter((product) => product.storeId === storeId)).map((row) => ({ id: row.id, name: row.name }))} onClose={() => setDialog(null)} onSave={createOrder} />}
    </>
  )
}

export default PurchaseOrders

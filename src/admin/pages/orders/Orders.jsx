import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import calendarIcon from '../../assets/icons/calendar-ink-16.svg'
import downloadIcon from '../../assets/icons/download-16.svg'
import filterIcon from '../../assets/icons/filter-16.svg'
import plusIcon from '../../assets/icons/plus-white-16.svg'
import Avatar from '../../components/Avatar'
import Button from '../../components/Button'
import Checkbox from '../../components/Checkbox'
import FilterSelect from '../../components/FilterSelect'
import PageHeader from '../../components/PageHeader'
import Pagination from '../../components/Pagination'
import SearchInput from '../../components/SearchInput'
import StatusPill from '../../components/StatusPill'
import Tabs from '../../components/Tabs'
import AssignRiderModal from '../../components/orders/AssignRiderModal'
import BulkBar from '../../components/orders/BulkBar'
import FiltersDrawer from '../../components/orders/FiltersDrawer'
import ProductThumb from '../../components/orders/ProductThumb'
import { card, focusRing } from '../../components/styles'
import { table } from '../../components/table'
import { useIsDesktop } from '../../components/useIsDesktop'
import { downloadCsv } from '../../data/csv'
import { dateRanges, deliveryFilters, formatGhs, itemsNote, matchesMoreFilters, moreFilterCount, noMoreFilters, orderAction, orderStatuses, orderTabs, orderTotal, ordersCsvRows, paymentFilters, paymentPill, tabFromQuery } from '../../data/orders'
import { nowLabel } from '../../data/ordersDetail'
import { useAdmin } from '../../session/admin'
import { useOrders } from '../../session/orders'
import MobileOrders from './MobileOrders'
import { openWhatsApp } from '../../data/whatsapp'

const pageSize = 8

function DesktopOrders() {
  const { orders, updateOrder } = useOrders()
  const { user } = useAdmin()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const tab = tabFromQuery(params.get('status'))
  const [query, setQuery] = useState('')
  const [range, setRange] = useState('month')
  const [payment, setPayment] = useState('all')
  const [delivery, setDelivery] = useState('all')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState([])
  const [notice, setNotice] = useState('')
  const [more, setMore] = useState(noMoreFilters)
  const [filtersOpen, setFiltersOpen] = useState(false)
  // Ids of the orders the rider dialog is open for, or null.
  const [assigning, setAssigning] = useState(null)

  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const days = dateRanges.find((option) => option.value === range).days
  // Everything but the tab, so each tab's count reflects the other filters.
  const basic = (order) =>
    order.daysAgo < days &&
    (payment === 'all' || order.payment.status === payment) &&
    (delivery === 'all' || order.status === delivery) &&
    words.every((word) => `${order.id} ${order.customer.name} ${order.customer.phone}`.toLowerCase().replaceAll(' ', '').includes(word.replaceAll(' ', '')))
  const matches = orderTabs.find((entry) => entry.id === tab).matches
  const filtered = orders.filter((order) => basic(order) && matchesMoreFilters(more)(order))
  const shown = filtered.filter(matches)
  // What the drawer's button promises for a set of filters that is not applied yet.
  const countFor = (filters) => orders.filter((order) => basic(order) && matches(order) && matchesMoreFilters(filters)(order)).length
  const pageCount = Math.max(1, Math.ceil(shown.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const rows = shown.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  const allSelected = rows.length > 0 && rows.every((order) => selected.includes(order.id))

  // Changing what is listed goes back to the first page and drops the selection.
  const refine = (setValue) => (value) => {
    setValue(value)
    setPage(1)
    setSelected([])
  }
  const changeTab = (id) => {
    setParams(id === 'all' ? {} : { status: id }, { replace: true })
    setPage(1)
    setSelected([])
  }
  const toggle = (id, on) => setSelected((current) => (on ? [...current, id] : current.filter((entry) => entry !== id)))
  const toggleAll = (on) => setSelected((current) => (on ? [...new Set([...current, ...rows.map((order) => order.id)])] : current.filter((id) => !rows.some((order) => order.id === id))))

  const pack = (order) => updateOrder(order.id, { status: 'packed', packedAt: nowLabel, activity: [...(order.activity ?? []), { by: user.name, text: 'Marked the order as packed', at: nowLabel }] })
  const act = (order, action) => {
    if (action.kind === 'assign') return setAssigning([order.id])
    if (action.status === 'packed') pack(order)
    else if (action.kind === 'status') updateOrder(order.id, { status: action.status })
    return setNotice(action.notice)
  }

  // The bulk bar acts on the ticked orders an action applies to and says how many that was.
  const picked = orders.filter((order) => selected.includes(order.id))
  const count = (list) => `${list.length} order${list.length === 1 ? '' : 's'}`
  const packPicked = () => {
    const ready = picked.filter((order) => order.status === 'new' || order.status === 'paid')
    ready.forEach(pack)
    setNotice(ready.length ? `${count(ready)} marked as packed.` : 'None of the selected orders are waiting to be packed.')
    if (ready.length) setSelected([])
  }
  const assignPicked = () => {
    const packed = picked.filter((order) => order.status === 'packed')
    if (packed.length) setAssigning(packed.map((order) => order.id))
    else setNotice('Only packed orders can be given to a rider. Mark them as packed first.')
  }
  const printPicked = () => navigate(`/admin/orders/${picked[0].id}/packing-slip${picked.length > 1 ? `?with=${picked.slice(1).map((order) => order.id).join(',')}` : ''}`)
  const messagePicked = () => {
    // WhatsApp opens one chat at a time, so an update to several customers is sent from each order's page.
    if (picked.length > 1) return setNotice('WhatsApp opens one chat at a time. Open each order and use “Send update” there.')
    const [order] = picked
    const text = `Hi ${order.customer.name.split(' ')[0]}, your order ${order.id} is ${orderStatuses[order.status].label.toLowerCase()}. We’ll message you again when that changes.`
    setNotice(openWhatsApp(order.customer.phone, text) ? `WhatsApp opened with an update for ${order.customer.name}. Press send there.` : `${order.customer.name} has no phone number to message.`)
    return setSelected([])
  }
  const assigningOrders = assigning ? orders.filter((order) => assigning.includes(order.id)) : []
  const moreCount = moreFilterCount(more)

  return (
    <>
      <PageHeader
        title="Orders"
        actions={
          <>
            <Button variant="outline" icon={downloadIcon} onClick={() => downloadCsv('orders.csv', ordersCsvRows(shown))}>
              Export
            </Button>
            <Button icon={plusIcon} to="/admin/orders/new">
              Add WhatsApp order
            </Button>
          </>
        }
      >
        Accept, pack and deliver customer orders.
      </PageHeader>
      <Tabs label="Order status" active={tab} onChange={changeTab} tabs={orderTabs.map((entry) => ({ id: entry.id, label: entry.label, to: entry.to, count: filtered.filter(entry.matches).length.toLocaleString('en-GB') }))} />
      <div className="flex flex-wrap items-center gap-2.5">
        <SearchInput value={query} onChange={refine(setQuery)} label="Search orders" placeholder="Search order no., customer or phone" />
        <FilterSelect label="" icon={calendarIcon} value={range} options={dateRanges} onChange={refine(setRange)} />
        <FilterSelect label="Payment" value={payment} options={paymentFilters} onChange={refine(setPayment)} />
        <FilterSelect label="Delivery" value={delivery} options={deliveryFilters} onChange={refine(setDelivery)} />
        <div className="min-w-0 flex-1" />
        <Button variant="outline" icon={filterIcon} onClick={() => setFiltersOpen(true)}>
          More filters{moreCount > 0 && ` · ${moreCount}`}
        </Button>
      </div>
      <p role="status" className={notice ? '-my-2 text-[13px] font-medium text-[#027a48]' : 'sr-only'}>
        {notice}
      </p>
      <div className={`${card} overflow-hidden`}>
        <div className="relative overflow-x-auto">
          <table className={`${table.table} min-w-[1040px]`}>
            <colgroup>
              <col className="w-[52px]" />
              <col className="w-[132px]" />
              <col className="w-[164px]" />
              <col />
              <col className="w-[90px]" />
              <col className="w-[154px]" />
              <col className="w-[148px]" />
              <col className="w-[142px]" />
            </colgroup>
            <thead>
              <tr className={table.headRow}>
                <th scope="col" className="py-3 pr-[14px] pl-5 text-left">
                  <Checkbox checked={allSelected} onChange={toggleAll} aria-label="Select all orders on this page" className="align-middle" />
                </th>
                <th scope="col" className={`${table.headCell} pr-[14px]`}>Order</th>
                <th scope="col" className={`${table.headCell} pr-[14px]`}>Customer</th>
                <th scope="col" className={`${table.headCell} pr-[14px]`}>Items</th>
                <th scope="col" className={`${table.headCell} pr-[14px] text-right`}>Total</th>
                <th scope="col" className={`${table.headCell} pr-[14px]`}>Payment</th>
                <th scope="col" className={`${table.headCell} pr-[14px]`}>Delivery</th>
                <th scope="col" className={`${table.headCell} pr-5`}>Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((order) => {
                const paid = paymentPill(order)
                const status = orderStatuses[order.status]
                const action = orderAction(order)
                return (
                  <tr key={order.id} className={table.row}>
                    <td className="py-[14px] pr-[14px] pl-5">
                      <Checkbox checked={selected.includes(order.id)} onChange={(on) => toggle(order.id, on)} aria-label={`Select order ${order.id}`} className="align-middle" />
                    </td>
                    <td className="py-[14px] pr-[14px]">
                      <div className="flex flex-col gap-0.5">
                        <Link to={`/admin/orders/${order.id}`} className={`${table.strong} rounded-[4px] after:absolute after:inset-0 ${focusRing}`}>
                          {order.id}
                        </Link>
                        <span className={table.sub}>{order.placed}</span>
                      </div>
                    </td>
                    <td className="py-[14px] pr-[14px]">
                      <div className="flex items-center gap-2.5">
                        <Avatar initials={order.customer.initials} />
                        <div className="flex min-w-0 flex-col gap-0.5">
                          <span className={table.title}>{order.customer.name}</span>
                          <span className={table.sub}>{order.customer.phone}</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-[14px] pr-[14px]">
                      <div className="flex items-center gap-3">
                        <ProductThumb image={order.items[0].image} />
                        <div className="flex min-w-0 flex-col gap-0.5">
                          <span className={table.title}>{order.items[0].name}</span>
                          <span className={table.sub}>{itemsNote(order)}</span>
                        </div>
                      </div>
                    </td>
                    <td className={`${table.cell} pr-[14px] text-right whitespace-nowrap`}>{formatGhs(orderTotal(order))}</td>
                    <td className="py-[14px] pr-[14px]">
                      <StatusPill tone={paid.tone}>{paid.label}</StatusPill>
                    </td>
                    <td className="py-[14px] pr-[14px]">
                      <StatusPill tone={status.tone}>{status.label}</StatusPill>
                    </td>
                    <td className="py-[14px] pr-5">
                      <div className="relative z-10 inline-flex">
                        {action.kind === 'link' ? (
                          <Button variant="outline" size="xs" to={action.to} aria-label={`${action.label}: order ${order.id}`}>
                            {action.label}
                          </Button>
                        ) : (
                          <Button variant={action.primary ? 'primary' : 'outline'} size="xs" onClick={() => act(order, action)} aria-label={`${action.label}: order ${order.id}`}>
                            {action.label}
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={8} className="border-b border-[#e7e5e1] px-5 py-10 text-center text-[14px] text-[#5b5853]">
                    No orders match these filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination page={currentPage} pageCount={pageCount} onChange={setPage}>
          {shown.length ? `Showing ${(currentPage - 1) * pageSize + 1}–${(currentPage - 1) * pageSize + rows.length} of ${shown.length.toLocaleString('en-GB')} orders` : 'No orders to show'}
        </Pagination>
      </div>
      {selected.length > 0 && <BulkBar count={selected.length} onMarkPacked={packPicked} onAssignRider={assignPicked} onPrintSlips={printPicked} onWhatsApp={messagePicked} onClear={() => setSelected([])} />}
      {filtersOpen && (
        <FiltersDrawer
          applied={more}
          shown={shown.length}
          countFor={countFor}
          onClose={() => setFiltersOpen(false)}
          onApply={(filters) => {
            refine(setMore)(filters)
            setFiltersOpen(false)
          }}
        />
      )}
      {assigningOrders.length > 0 && (
        <AssignRiderModal
          orders={assigningOrders}
          onClose={() => setAssigning(null)}
          onAssigned={(rider) => {
            setNotice(`${assigningOrders.length === 1 ? assigningOrders[0].id : count(assigningOrders)} out for delivery with ${rider.name}.`)
            setAssigning(null)
            setSelected([])
          }}
        />
      )}
    </>
  )
}

// The phone design is cards under status chips rather than a table (see MobileOrders).
function Orders() {
  const desktop = useIsDesktop()
  return desktop ? <DesktopOrders /> : <MobileOrders />
}

export default Orders

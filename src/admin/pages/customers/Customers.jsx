import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import chatIcon from '../../assets/customers/chat-white-16.svg'
import downloadIcon from '../../assets/icons/download-16.svg'
import Avatar from '../../components/Avatar'
import Button from '../../components/Button'
import AddCustomerDrawer from '../../components/customers/AddCustomerDrawer'
import MessageModal from '../../components/customers/MessageModal'
import FilterSelect from '../../components/FilterSelect'
import PageHeader from '../../components/PageHeader'
import Pagination from '../../components/Pagination'
import StatCard from '../../components/payments/StatCard'
import SearchInput from '../../components/SearchInput'
import StatusPill from '../../components/StatusPill'
import { card, focusRing } from '../../components/styles'
import { table } from '../../components/table'
import Tabs from '../../components/Tabs'
import { downloadCsv } from '../../data/csv'
import { customerSorts, customerStats, customerTabs, customersCsvRows, formatSpent, hasWhatsApp, tagPill } from '../../data/customers'
import { useCustomers } from '../../data/customersStore'
import { stores } from '../../data/stores'
import { copyMessage } from '../../data/whatsapp'

const pageSize = 8
const storeFilters = [{ value: 'all', label: 'All' }, ...stores.map((store) => ({ value: store.id, label: store.name }))]
// The Tags column has room for two pills; the rest are counted.
const tagsShown = 2

function Customers() {
  const { customers, segments, addCustomer } = useCustomers()
  const [params, setParams] = useSearchParams()
  const segment = segments.find((entry) => entry.id === params.get('segment'))
  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')
  const [region, setRegion] = useState('all')
  const [store, setStore] = useState('all')
  const [sort, setSort] = useState('spent')
  const [page, setPage] = useState(1)
  const [overlay, setOverlay] = useState(null)
  const [notice, setNotice] = useState('')

  const regions = [...new Set(customers.map((customer) => customer.region).filter(Boolean))].sort()
  const regionFilters = [{ value: 'all', label: 'All' }, ...regions.map((name) => ({ value: name, label: name }))]
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  // Everything but the tab, so each tab's count reflects the other filters.
  const filtered = customers.filter(
    (customer) =>
      (!segment || segment.matches(customer)) &&
      (region === 'all' || customer.region === region) &&
      (store === 'all' || customer.stores.includes(store)) &&
      words.every((word) => `${customer.name} ${customer.email} ${customer.phone}`.toLowerCase().replaceAll(' ', '').includes(word.replaceAll(' ', ''))),
  )
  const shown = filtered.filter(customerTabs.find((entry) => entry.id === tab).matches).sort(customerSorts.find((entry) => entry.value === sort).compare)
  const pageCount = Math.max(1, Math.ceil(shown.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const rows = shown.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  const reachable = shown.filter(hasWhatsApp)

  // Changing what is listed goes back to the first page.
  const refine = (setValue) => (value) => {
    setValue(value)
    setPage(1)
  }
  const message = () => {
    if (reachable.length === 0) return setNotice('None of the customers listed have WhatsApp updates on.')
    setOverlay('message')
  }
  const save = (customer) => {
    addCustomer(customer)
    setOverlay(null)
    setNotice(`${customer.name} added to your customers.`)
  }

  return (
    <>
      <PageHeader
        title="Customers"
        actions={
          <>
            <Button variant="secondary" onClick={() => setOverlay('add')}>
              Add customer
            </Button>
            <Button variant="secondary" to="/admin/customers/segments">
              Segments
            </Button>
            <Button variant="secondary" to="/admin/customers/messages">
              Messages
            </Button>
            <Button variant="outline" icon={downloadIcon} onClick={() => downloadCsv('customers.csv', customersCsvRows(shown))}>
              Export
            </Button>
            <Button icon={chatIcon} onClick={message}>
              Message on WhatsApp
            </Button>
          </>
        }
      >
        Everyone who has shopped with you or created an account.
      </PageHeader>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {customerStats(customers).map((stat) => (
          <StatCard key={stat.label} stat={stat} />
        ))}
      </div>
      <Tabs label="Customer group" active={tab} onChange={refine(setTab)} tabs={customerTabs.map((entry) => ({ id: entry.id, label: entry.label, count: filtered.filter(entry.matches).length.toLocaleString('en-GB') }))} />
      <div className="flex flex-wrap items-center gap-2.5">
        <SearchInput value={query} onChange={refine(setQuery)} label="Search customers" placeholder="Search by name, email or phone" className="w-[320px]" />
        <FilterSelect label="Region" value={region} options={regionFilters} onChange={refine(setRegion)} />
        <FilterSelect label="Store" value={store} options={storeFilters} onChange={refine(setStore)} />
        {segment && (
          <button type="button" onClick={() => setParams({}, { replace: true })} aria-label={`Segment: ${segment.name}. Show all customers`} className={`flex items-center gap-2 rounded-[10px] bg-brand py-2.5 pr-3 pl-[14px] text-[13px] font-medium whitespace-nowrap text-white ${focusRing}`}>
            Segment: {segment.name}
            <span aria-hidden="true">×</span>
          </button>
        )}
        <div className="min-w-0 flex-1" />
        <FilterSelect label="Sort" value={sort} options={customerSorts} onChange={refine(setSort)} />
      </div>
      <p role="status" className={notice ? '-my-2 text-[13px] font-medium text-[#027a48]' : 'sr-only'}>
        {notice}
      </p>
      <div className={`${card} overflow-hidden`}>
        {/* `relative` keeps the visually hidden column heading inside the scrolling area, so it cannot widen the page. */}
        <div className="relative overflow-x-auto">
          <table className={`${table.table} min-w-[1040px]`}>
            <colgroup>
              <col />
              <col className="w-[138px]" />
              <col className="w-[164px]" />
              <col className="w-[70px]" />
              <col className="w-[104px]" />
              <col className="w-[98px]" />
              <col className="w-[184px]" />
              <col className="w-[80px]" />
            </colgroup>
            <thead>
              <tr className={table.headRow}>
                <th scope="col" className={`${table.headCell} pr-[14px] pl-5`}>Customer</th>
                <th scope="col" className={`${table.headCell} pr-[14px]`}>Phone</th>
                <th scope="col" className={`${table.headCell} pr-[14px]`}>Location</th>
                <th scope="col" className={`${table.headCell} pr-[14px] text-right`}>Orders</th>
                <th scope="col" className={`${table.headCell} pr-[14px] text-right`}>Spent</th>
                <th scope="col" className={`${table.headCell} pr-[14px]`}>Last order</th>
                <th scope="col" className={`${table.headCell} pr-[14px]`}>Tags</th>
                <th scope="col" className={`${table.headCell} pr-5`}>
                  <span className="sr-only">Open</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((customer) => (
                <tr key={customer.id} className={table.row}>
                  <td className="py-[14px] pr-[14px] pl-5">
                    <div className="flex items-center gap-2.5">
                      <Avatar initials={customer.initials} />
                      <div className="flex min-w-0 flex-col gap-0.5">
                        <Link to={`/admin/customers/${customer.id}`} className={`${table.title} rounded-[4px] after:absolute after:inset-0 ${focusRing}`}>
                          {customer.name}
                        </Link>
                        <span className={table.sub}>{customer.email || 'No email'}</span>
                      </div>
                    </div>
                  </td>
                  <td className={`${table.cell} pr-[14px] whitespace-nowrap`}>{customer.phone}</td>
                  <td className={`${table.cell} truncate pr-[14px]`}>{customer.location}</td>
                  <td className={`${table.cell} pr-[14px] text-right`}>{customer.orders}</td>
                  <td className={`${table.cell} pr-[14px] text-right whitespace-nowrap`}>{formatSpent(customer)}</td>
                  <td className={`${table.cell} truncate pr-[14px]`}>{customer.lastOrder}</td>
                  <td className="py-[14px] pr-[14px]">
                    <div className="flex items-center gap-1.5 overflow-hidden">
                      {customer.tags.slice(0, tagsShown).map((tag) => (
                        <StatusPill key={tag} tone={tagPill(tag).tone}>
                          {tagPill(tag).label}
                        </StatusPill>
                      ))}
                      {customer.tags.length > tagsShown && <span className="text-[12px] font-semibold text-[#5b5853]">+{customer.tags.length - tagsShown}</span>}
                    </div>
                  </td>
                  <td className="py-[14px] pr-5">
                    <div className="relative z-10 inline-flex">
                      <Button variant="outline" size="xs" to={`/admin/customers/${customer.id}`} aria-label={`View ${customer.name}`}>
                        View
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={8} className="border-b border-[#e7e5e1] px-5 py-10 text-center text-[14px] text-[#5b5853]">
                    No customers match these filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination page={currentPage} pageCount={pageCount} onChange={setPage}>
          {shown.length ? `Showing ${(currentPage - 1) * pageSize + 1}–${(currentPage - 1) * pageSize + rows.length} of ${shown.length} customers` : 'No customers to show'}
        </Pagination>
      </div>
      {overlay === 'add' && <AddCustomerDrawer existing={customers} onClose={() => setOverlay(null)} onSave={save} />}
      {overlay === 'message' && (
        <MessageModal
          to={`To ${reachable.length} customer${reachable.length === 1 ? '' : 's'} with WhatsApp updates on`}
          firstName="there"
          bulk
          onClose={() => setOverlay(null)}
          onSend={async ({ text }) => {
            setOverlay(null)
            setNotice((await copyMessage(text)) ? `Message copied. Paste it into WhatsApp for the ${reachable.length} customer${reachable.length === 1 ? '' : 's'} listed.` : 'The message couldn’t be copied. Select it and copy it by hand.')
          }}
        />
      )}
    </>
  )
}

export default Customers

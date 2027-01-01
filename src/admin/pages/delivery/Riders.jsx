import { useState } from 'react'
import plusIcon from '../../assets/icons/plus-white-16.svg'
import Button from '../../components/Button'
import PageHeader from '../../components/PageHeader'
import StatusPill from '../../components/StatusPill'
import AssignModal from '../../components/delivery/AssignModal'
import RiderModal from '../../components/delivery/RiderModal'
import { listTable, squarePill } from '../../components/delivery/listTable'
import { card } from '../../components/styles'
import { downloadCsv } from '../../data/csv'
import { riderStats, riderStatuses, ridersToday, waybillRows } from '../../data/delivery'
import { nowLabel } from '../../data/ordersDetail'
import { useRiders } from '../../data/ridersStore'
import { useAdmin } from '../../session/admin'
import { useOrders } from '../../session/orders'

const noteTones = { success: 'text-[#027a48]', danger: 'text-[#b42318]', muted: 'text-[#6b6b6b]' }
const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-')

// Riders are stored in Supabase; their runs are the orders that are out for delivery in their name.
function Riders() {
  const { riders: stored, loading, error, addRider, updateRider, clearRidersError } = useRiders()
  const { orders: allOrders, updateOrder } = useOrders()
  const { storeId, user } = useAdmin()
  // { kind: 'add' } | { kind: 'edit' | 'assign', id }
  const [dialog, setDialog] = useState(null)
  const [notice, setNotice] = useState('')
  if (loading) return null

  const orders = allOrders.filter((order) => order.store === storeId)
  const riders = ridersToday(stored, orders)
  const waiting = orders.filter((order) => order.status === 'packed').map((order) => ({ id: order.id, customer: order.customer.name, area: order.customer.area || order.customer.region || '—' }))
  const active = dialog?.id ? riders.find((rider) => rider.id === dialog.id) : null

  const saveRider = (values) => {
    clearRidersError()
    if (active) {
      updateRider(active.id, values)
      setNotice(`${values.name} saved.`)
    } else {
      addRider(values)
      setNotice(`${values.name} added as a rider.`)
    }
    setDialog(null)
  }

  // Hands the chosen packed orders to the rider: each moves to "Out for delivery" in their name.
  const assignRun = (ids) => {
    ids.forEach((id) => {
      const order = orders.find((entry) => entry.id === id)
      updateOrder(id, { status: 'out-for-delivery', rider: { name: active.name, initials: active.initials }, dispatchedAt: nowLabel, activity: [...(order.activity ?? []), { by: user.name, text: `Assigned ${active.name}`, at: nowLabel }] })
    })
    setNotice(`${ids.length} ${ids.length === 1 ? 'order' : 'orders'} assigned to ${active.name}.`)
    setDialog(null)
  }

  // What the row's button does depends on where the rider is.
  const action = (rider) => {
    const label = (text) => `${text}: ${rider.name}`
    if (rider.status === 'in-transit')
      return (
        <Button variant="secondary" size="xs" className="text-[13px]" onClick={() => downloadCsv(`waybill-${slug(rider.name)}-${new Date().toISOString().slice(0, 10)}.csv`, waybillRows(rider))} aria-label={label('Download waybill')}>
          Waybill
        </Button>
      )
    if (rider.status === 'at-hub' && waiting.length > 0)
      return (
        <Button variant="secondary" size="xs" className="text-[13px]" onClick={() => setDialog({ kind: 'assign', id: rider.id })} aria-label={label('Assign orders')}>
          Assign
        </Button>
      )
    return (
      <Button variant="secondary" size="xs" className="text-[13px]" onClick={() => setDialog({ kind: 'edit', id: rider.id })} aria-label={label('Edit')}>
        Edit
      </Button>
    )
  }

  return (
    <>
      <PageHeader
        title="Riders"
        actions={
          <Button icon={plusIcon} onClick={() => setDialog({ kind: 'add' })}>
            Add rider
          </Button>
        }
      >
        Today’s runs, who’s carrying what, and partner couriers for outside Accra.
      </PageHeader>
      <div className="flex flex-wrap gap-4">
        {riderStats(orders, riders).map((stat) => (
          <div key={stat.label} className={`${card} flex min-w-0 flex-1 basis-[220px] flex-col gap-1.5 p-5 whitespace-nowrap`}>
            <p className="text-[13px] font-medium text-[#4a4a4a]">{stat.label}</p>
            <p className="text-[26px] font-semibold text-[#111]">{stat.value}</p>
            <p className={`text-[12px] font-medium ${noteTones[stat.tone]}`}>{stat.note}</p>
          </div>
        ))}
      </div>
      <p role="status" className={error || notice ? `-my-2 text-[13px] font-medium ${error ? 'text-[#b42318]' : 'text-[#027a48]'}` : 'sr-only'}>
        {error || notice}
      </p>
      <div className={`${card} overflow-hidden`}>
        <div className="relative overflow-x-auto">
          <table className="w-full min-w-[980px] table-fixed border-collapse">
            <colgroup>
              <col />
              <col className="w-[196px]" />
              <col className="w-[166px]" />
              <col className="w-[236px]" />
              <col className="w-[146px]" />
              <col className="w-[110px]" />
            </colgroup>
            <thead>
              <tr className="bg-[#f5f5f5]">
                <th scope="col" className={`${listTable.headCell} pl-5`}>Rider</th>
                <th scope="col" className={listTable.headCell}>Zone</th>
                <th scope="col" className={listTable.headCell}>Today</th>
                <th scope="col" className={listTable.headCell}>Current run</th>
                <th scope="col" className={listTable.headCell}>Status</th>
                <th scope="col" className="py-3 pr-5">
                  <span className="sr-only">Action</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {riders.map((rider) => {
                const status = riderStatuses[rider.status]
                return (
                  <tr key={rider.id} className={listTable.row}>
                    <td className={`${listTable.cell} pl-5`}>
                      <div className="flex min-w-0 flex-col gap-0.5">
                        <span className={listTable.strong}>{rider.name}</span>
                        <span className={listTable.sub}>{rider.partner ? `Partner · ${rider.partner}` : [rider.phone, rider.vehicle].filter(Boolean).join(' · ') || 'No phone number yet'}</span>
                      </div>
                    </td>
                    <td className={listTable.cell}>
                      <div className={listTable.main}>{rider.zone || '—'}</div>
                    </td>
                    {[rider.today, rider.run].map(([main, sub], index) => (
                      // Two fixed columns (today, current run), so the index is a stable key.
                      <td key={index} className={listTable.cell}>
                        <div className="flex min-w-0 flex-col gap-0.5">
                          <span className={listTable.main}>{main}</span>
                          {sub && <span className={listTable.sub}>{sub}</span>}
                        </div>
                      </td>
                    ))}
                    <td className={listTable.cell}>
                      <StatusPill tone={status.tone} className={squarePill}>
                        {status.label}
                      </StatusPill>
                    </td>
                    <td className="py-[14px] pr-5">{action(rider)}</td>
                  </tr>
                )
              })}
              {riders.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-[14px] text-[#5b5853]">
                    No riders yet. Add your riders and courier partners to hand orders to them.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      {dialog?.kind === 'assign' && active && <AssignModal rider={active} orders={waiting} onAssign={assignRun} onClose={() => setDialog(null)} />}
      {(dialog?.kind === 'add' || (dialog?.kind === 'edit' && active)) && <RiderModal rider={active} onSave={saveRider} onClose={() => setDialog(null)} />}
    </>
  )
}

export default Riders

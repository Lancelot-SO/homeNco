import { useState } from 'react'
import truckIcon from '../../assets/orders/truck-white-16.svg'
import Button from '../Button'
import Checkbox from '../Checkbox'
import Field from '../Field'
import Modal, { ModalActions } from '../Modal'
import { useIsDesktop } from '../useIsDesktop'
import { itemCount, itemsLabel } from '../../data/orders'
import { nowLabel } from '../../data/ordersDetail'
import { ridersToday } from '../../data/delivery'
import { defaultRiderNote, riderFor } from '../../data/ordersRiders'
import { useRiders } from '../../data/ridersStore'
import { useAdmin } from '../../session/admin'
import { useOrders } from '../../session/orders'
import BottomSheet from '../BottomSheet'
import { openWhatsApp } from '../../data/whatsapp'

// Hands one order, or several from the list's bulk bar, to a rider and moves them to "Out for delivery".
// `onAssigned(rider)` runs after the orders are updated. On phones it is a bottom sheet with the suggested rider first;
// the sheet has no note field, so the rider gets the standard note.
function AssignForm({ riders, orders, onClose, onAssigned }) {
  const { updateOrder } = useOrders()
  const { user } = useAdmin()
  const desktop = useIsDesktop()
  const [suggested] = useState(() => riderFor(riders, orders))
  const [riderId, setRiderId] = useState(suggested.id)
  const [note, setNote] = useState(defaultRiderNote)
  const [notify, setNotify] = useState(true)
  const rider = riders.find((entry) => entry.id === riderId)
  const [first] = orders
  const items = orders.reduce((sum, order) => sum + itemCount(order), 0)

  const assign = () => {
    orders.forEach((order) =>
      updateOrder(order.id, {
        status: 'out-for-delivery',
        rider: { name: rider.name, initials: rider.initials, note: note.trim() },
        dispatchedAt: nowLabel,
        activity: [...(order.activity ?? []), { by: user.name, text: `Assigned ${rider.name}`, at: nowLabel }],
      }),
    )
    // One order: WhatsApp opens with the rider's details for its customer. Several are told one by one from each order.
    if (notify && orders.length === 1) openWhatsApp(orders[0].customer.phone, `Hi ${orders[0].customer.name.split(' ')[0]}, your order ${orders[0].id} is on its way with ${rider.name}. They will call you before they arrive.`)
    onAssigned(rider)
  }

  if (!desktop)
    return (
      <BottomSheet title="Assign a rider" subtitle={orders.length === 1 ? `${first.customer.area} · ${itemsLabel(first)}` : `${orders.length} orders · ${items} items`} onClose={onClose}>
        <div role="radiogroup" aria-label="Rider" className="flex flex-col gap-[14px]">
          {[suggested, ...riders.filter((entry) => entry.id !== suggested.id)].map((entry) => {
            const chosen = entry.id === riderId
            return (
              <label key={entry.id} className={`flex cursor-pointer items-center gap-2.5 rounded-[12px] border px-[14px] py-3 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand ${chosen ? 'border-brand shadow-[inset_0_0_0_0.5px_var(--color-brand)]' : 'border-line'}`}>
                <input type="radio" name="rider" checked={chosen} onChange={() => setRiderId(entry.id)} className="sr-only" />
                <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#f5f5f5] text-[12px] font-semibold text-[#111]">
                  {entry.initials}
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="truncate text-[14px] font-semibold text-[#111]">{entry.name}</span>
                  <span className="truncate text-[12px] text-[#6b6b6b]">{entry.brief}</span>
                </span>
              </label>
            )
          })}
        </div>
        <Button size={null} icon={truckIcon} onClick={assign} className="w-full px-4 py-[13px] text-[14px]">
          Assign {rider.name}
        </Button>
      </BottomSheet>
    )

  return (
    <Modal title="Assign a rider" subtitle={orders.length === 1 ? `${first.id} · ${first.customer.name} · ${first.customer.area} · ${itemsLabel(first)}` : `${orders.length} orders · ${items} items`} onClose={onClose} width="max-w-[520px]">
      <div role="radiogroup" aria-label="Rider" className="flex flex-col gap-2">
        {riders.map((entry) => {
          const chosen = entry.id === riderId
          return (
            <label
              key={entry.id}
              className={`flex cursor-pointer items-center gap-3 rounded-[12px] border px-[14px] py-3 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand ${chosen ? 'border-brand shadow-[inset_0_0_0_0.5px_var(--color-brand)]' : 'border-line hover:bg-[#fbfaf9]'}`}
            >
              <input type="radio" name="rider" checked={chosen} onChange={() => setRiderId(entry.id)} className="sr-only" />
              <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#f5f5f5] text-[13px] font-semibold text-[#111]">
                {entry.initials}
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="truncate text-[14px] font-semibold text-[#111]">{entry.name}</span>
                <span className="truncate text-[12px] text-[#6b6b6b]">{entry.zone}</span>
              </span>
              <span className="flex shrink-0 flex-col items-end gap-0.5 text-[12px] whitespace-nowrap">
                <span className="font-medium text-[#4a4a4a]">{entry.load}</span>
                <span className="text-[#6b6b6b]">{entry.eta}</span>
              </span>
            </label>
          )
        })}
      </div>
      <Field label="Note for rider" value={note} onChange={(event) => setNote(event.target.value)} inputClassName="rounded-[12px]" />
      {orders.length === 1 && (
        <Checkbox size="sm" checked={notify} onChange={setNotify} className="self-start">
          Open WhatsApp to send the customer the rider’s details
        </Checkbox>
      )}
      <ModalActions>
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button icon={truckIcon} onClick={assign}>
          Assign {rider.name}
        </Button>
      </ModalActions>
    </Modal>
  )
}

// Waits for the riders, and says so when there is nobody to hand the order to.
function AssignRiderModal({ orders, onClose, onAssigned }) {
  const { riders, loading } = useRiders()
  const { orders: all } = useOrders()
  if (loading) return null
  const available = ridersToday(riders, all).filter((rider) => rider.active)
  if (available.length === 0)
    return (
      <Modal title="Assign a rider" subtitle="There are no riders to choose from yet. Add your riders and courier partners first." onClose={onClose}>
        <ModalActions>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button to="/admin/delivery/riders">Add a rider</Button>
        </ModalActions>
      </Modal>
    )
  return <AssignForm riders={available} orders={orders} onClose={onClose} onAssigned={onAssigned} />
}

export default AssignRiderModal

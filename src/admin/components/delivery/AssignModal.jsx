import { useState } from 'react'
import Button from '../Button'
import Checkbox from '../Checkbox'
import Modal, { ModalActions } from '../Modal'

// Picks which packed orders go out on a rider's next run. `orders` is [{ id, customer, area }].
function AssignModal({ rider, orders, onAssign, onClose }) {
  const [chosen, setChosen] = useState(orders.map((order) => order.id))
  const [error, setError] = useState('')

  const toggle = (id, on) => {
    setChosen((current) => (on ? [...current, id] : current.filter((entry) => entry !== id)))
    setError('')
  }

  const assign = (event) => {
    event.preventDefault()
    if (chosen.length === 0) return setError('Choose at least one order for this run.')
    // Keep the packing order, whatever order the boxes were ticked in.
    return onAssign(orders.filter((order) => chosen.includes(order.id)).map((order) => order.id))
  }

  return (
    <Modal title={`Assign run · ${rider.name}`} subtitle={`Packed orders waiting at the hub for ${rider.zone}.`} onClose={onClose}>
      <form onSubmit={assign} noValidate className="flex flex-col gap-5">
        <ul className="flex flex-col rounded-[12px] border border-line">
          {orders.map((order) => (
            <li key={order.id} className="border-t border-line px-4 py-3 first:border-t-0">
              <Checkbox size="sm" checked={chosen.includes(order.id)} onChange={(on) => toggle(order.id, on)} className="w-full">
                <span className="flex min-w-0 flex-1 items-baseline gap-2">
                  <span className="text-[14px] font-semibold text-[#111]">{order.id}</span>
                  <span className="min-w-0 flex-1 truncate text-[13px] text-[#4a4a4a]">{order.customer}</span>
                  <span className="text-[12px] text-[#6b6b6b]">{order.area}</span>
                </span>
              </Checkbox>
            </li>
          ))}
        </ul>
        {error && (
          <p role="alert" className="-my-1 text-[12px] font-medium text-[#b42318]">
            {error}
          </p>
        )}
        <ModalActions>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Assign {chosen.length || ''} {chosen.length === 1 ? 'order' : 'orders'}</Button>
        </ModalActions>
      </form>
    </Modal>
  )
}

export default AssignModal

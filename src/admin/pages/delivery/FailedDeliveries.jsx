import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router'
import Button from '../../components/Button'
import Field from '../../components/Field'
import Modal, { ModalActions } from '../../components/Modal'
import PageHeader from '../../components/PageHeader'
import SelectField from '../../components/SelectField'
import StatusPill from '../../components/StatusPill'
import FailedFixModal from '../../components/delivery/FailedFixModal'
import { listTable, squarePill } from '../../components/delivery/listTable'
import { card, focusRing } from '../../components/styles'
import { failureReasons, fixFailedDelivery, loadFailedDeliveries, reportFailedDelivery } from '../../data/failedDeliveries'
import { useAdmin } from '../../session/admin'
import { useOrders } from '../../session/orders'

// Note a delivery that did not happen: which order on the road, and why.
function ReportModal({ orders, onSave, onClose }) {
  const [orderId, setOrderId] = useState(orders[0].uuid)
  const [reason, setReason] = useState(failureReasons[0].reason)
  const [detail, setDetail] = useState('')
  return (
    <Modal title="Report a failed delivery" subtitle="For an order that is out for delivery." onClose={onClose} width="max-w-[480px]">
      <form
        onSubmit={(event) => {
          event.preventDefault()
          onSave(orderId, reason, detail.trim())
        }}
        className="flex flex-col gap-5"
        noValidate
      >
        <SelectField label="Order" value={orderId} onChange={setOrderId} options={orders.map((order) => ({ value: order.uuid, label: `${order.id} · ${order.customer.name}` }))} />
        <SelectField label="What happened" value={reason} onChange={setReason} options={failureReasons.map((entry) => entry.reason)} />
        <Field label="Details (optional)" value={detail} onChange={(event) => setDetail(event.target.value)} placeholder="Called 3 times, waited 15 min" autoComplete="off" />
        <ModalActions>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Report</Button>
        </ModalActions>
      </form>
    </Modal>
  )
}

function FailedDeliveries() {
  const { storeId } = useAdmin()
  const { orders } = useOrders()
  const onRoad = orders.filter((order) => order.store === storeId && order.status === 'out-for-delivery')
  // null until read.
  const [loaded, setDeliveries] = useState(null)
  const deliveries = loaded ?? []
  const [reporting, setReporting] = useState(false)
  const [failed, setFailed] = useState('')

  const show = useCallback((result) => {
    if (result.error) return setFailed('Failed deliveries couldn’t be loaded. Check your connection and reload the page.')
    return setDeliveries(result.deliveries)
  }, [])
  useEffect(() => {
    loadFailedDeliveries(storeId).then(show)
  }, [storeId, show])
  const afterSave = (result, message) => {
    setFailed(result.error ? 'That couldn’t be saved. Check your connection and try again.' : '')
    setNotice(result.error ? '' : message)
    return loadFailedDeliveries(storeId).then(show)
  }
  const [fixing, setFixing] = useState(null)
  const [notice, setNotice] = useState('')

  const active = deliveries.find((delivery) => delivery.id === fixing)

  const finish = (outcome, address) => {
    fixFailedDelivery(active.orderId, outcome, address).then((result) => afterSave(result, `${active.id}: ${outcome.toLowerCase().replace(' · ', ' for ')}.`))
    setFixing(null)
  }

  return (
    <>
      <PageHeader
        title="Failed deliveries"
        actions={
          <Button onClick={() => (onRoad.length ? setReporting(true) : setNotice('No order is out for delivery right now, so there is nothing to report.'))}>Report a failed delivery</Button>
        }
      >
        Deliveries that didn’t happen and what to do next.</PageHeader>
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
          <table className="w-full min-w-[1000px] table-fixed border-collapse">
            <colgroup>
              <col />
              <col className="w-[216px]" />
              <col className="w-[146px]" />
              <col className="w-[276px]" />
              <col className="w-[106px]" />
              <col className="w-[210px]" />
            </colgroup>
            <thead>
              <tr className="bg-[#f5f5f5]">
                <th scope="col" className={`${listTable.headCell} pl-5`}>Order</th>
                <th scope="col" className={listTable.headCell}>Customer</th>
                <th scope="col" className={listTable.headCell}>Rider</th>
                <th scope="col" className={listTable.headCell}>What happened</th>
                <th scope="col" className={`${listTable.headCell} text-right`}>ATTEMPTS</th>
                <th scope="col" className="py-3 pr-5">
                  <span className="sr-only">Next step</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {deliveries.map((delivery) => (
                <tr key={delivery.id} className={listTable.row}>
                  <td className={`${listTable.cell} pl-5`}>
                    <div className="flex min-w-0 flex-col items-start gap-0.5">
                      <Link to={`/admin/orders/${delivery.id}`} className={`${listTable.strong} rounded-[4px] after:absolute after:inset-0 ${focusRing}`}>
                        {delivery.id}
                      </Link>
                      <span className={listTable.sub}>{delivery.date}</span>
                    </div>
                  </td>
                  <td className={listTable.cell}>
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <span className={listTable.main}>{delivery.customer}</span>
                      <span className={listTable.sub}>{delivery.area}</span>
                    </div>
                  </td>
                  <td className={listTable.cell}>
                    <div className={listTable.main}>{delivery.rider}</div>
                  </td>
                  <td className={listTable.cell}>
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <span className={listTable.main}>{delivery.reason}</span>
                      <span className={listTable.sub}>{delivery.detail}</span>
                    </div>
                  </td>
                  <td className={`${listTable.cell} text-right text-[14px] text-[#111]`}>{delivery.attempts}</td>
                  <td className="py-[14px] pr-5">
                    <div className="relative z-10 inline-flex">
                      {delivery.outcome ? (
                        <StatusPill tone="success" className={squarePill}>
                          {delivery.outcome}
                        </StatusPill>
                      ) : (
                        <Button variant="secondary" size="xs" className="text-[13px]" onClick={() => setFixing(delivery.id)} aria-label={`${delivery.action}: order ${delivery.id}`}>
                          {delivery.action}
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {deliveries.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-[14px] text-[#5b5853]">
                    {loaded ? 'No failed deliveries. When a rider can’t hand an order over, report it here.' : 'Loading…'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      {reporting && (
        <ReportModal
          orders={onRoad}
          onClose={() => setReporting(false)}
          onSave={(orderId, reason, detail) => {
            reportFailedDelivery(orderId, reason, detail).then((result) => afterSave(result, 'Failed delivery reported.'))
            setReporting(false)
          }}
        />
      )}
      {active && <FailedFixModal delivery={active} onDone={finish} onClose={() => setFixing(null)} />}
    </>
  )
}

export default FailedDeliveries

import { useState } from 'react'
import { Link } from 'react-router'
import Button from '../../components/Button'
import PageHeader from '../../components/PageHeader'
import StatusPill from '../../components/StatusPill'
import FailedFixModal from '../../components/delivery/FailedFixModal'
import { listTable, squarePill } from '../../components/delivery/listTable'
import { card, focusRing } from '../../components/styles'
import { seedFailedDeliveries } from '../../data/delivery'

function FailedDeliveries() {
  const [deliveries, setDeliveries] = useState(seedFailedDeliveries)
  const [fixing, setFixing] = useState(null)
  const [notice, setNotice] = useState('')

  const active = deliveries.find((delivery) => delivery.id === fixing)

  const finish = (outcome) => {
    setDeliveries(deliveries.map((delivery) => (delivery.id === fixing ? { ...delivery, outcome } : delivery)))
    setNotice(`${fixing}: ${outcome.toLowerCase().replace(' · ', ' for ')}.`)
    setFixing(null)
  }

  return (
    <>
      <PageHeader title="Failed deliveries">Deliveries that didn’t happen and what to do next.</PageHeader>
      <p role="status" className={notice ? '-my-2 text-[13px] font-medium text-[#027a48]' : 'sr-only'}>
        {notice}
      </p>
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
            </tbody>
          </table>
        </div>
      </div>
      {active && <FailedFixModal delivery={active} onDone={finish} onClose={() => setFixing(null)} />}
    </>
  )
}

export default FailedDeliveries

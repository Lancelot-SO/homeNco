import { useState } from 'react'
import { Link } from 'react-router'
import downloadIcon from '../../assets/payments/download-thin-16.svg'
import returnsIcon from '../../assets/payments/returns-16.svg'
import { downloadCsv } from '../../data/csv'
import { customerId } from '../../data/customers'
import { formatMoney, paymentBreakdown, paymentTimeline, receiptCsvRows, statusLabel, transactionStatuses } from '../../data/payments'
import Button from '../Button'
import Drawer from '../Drawer'
import { ModalActions, ModalRow } from '../Modal'
import StatusPill from '../StatusPill'
import { card, textLink } from '../styles'

// One Paystack transaction in full. `onRefund(transaction)` is called once the refund has been confirmed.
function PaymentDrawer({ transaction, onClose, onRefund }) {
  const [confirming, setConfirming] = useState(false)
  const breakdown = paymentBreakdown(transaction)
  const amount = formatMoney(transaction.amount)

  return (
    <Drawer width="w-[440px]" title={transaction.ref} subtitle={`Paystack transaction · ${transaction.day} Nov 2026, ${transaction.time}`} onClose={onClose}>
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="text-[30px] font-semibold text-[#111]">{amount}</span>
        <StatusPill tone={transactionStatuses[transaction.status].tone}>{transaction.status === 'successful' ? 'Paid' : statusLabel(transaction)}</StatusPill>
      </div>
      <section className={`${card} flex flex-col gap-4 p-6`}>
        <h3 className="text-[16px] font-semibold text-[#111]">Payment</h3>
        <ModalRow label="Method">{breakdown.method}</ModalRow>
        <ModalRow label="Channel">{breakdown.channel}</ModalRow>
        <ModalRow label="Order">
          <Link to={`/admin/orders/${transaction.order}`} className={textLink}>
            {transaction.order}
          </Link>
        </ModalRow>
        <ModalRow label="Customer">
          <Link to={`/admin/customers/${customerId(transaction.customer.name)}`} className={textLink}>
            {transaction.customer.name}
          </Link>
        </ModalRow>
        <ModalRow label="Paystack fee">{breakdown.fee}</ModalRow>
        <ModalRow label="You receive" tone={breakdown.earned ? 'text-[#027a48]' : 'text-[#111]'}>
          {breakdown.receive}
        </ModalRow>
        <ModalRow label="Settles">{breakdown.settles}</ModalRow>
      </section>
      <section className={`${card} flex flex-col gap-4 p-6`}>
        <h3 className="text-[16px] font-semibold text-[#111]">Timeline</h3>
        <ol className="flex flex-col gap-4">
          {paymentTimeline(transaction).map((step) => (
            <li key={step.text} className="flex items-start gap-3">
              <span className="w-[46px] shrink-0 text-[12px] font-medium whitespace-nowrap text-[#6b6b6b]">{step.time}</span>
              <span className="min-w-0 flex-1 text-[13px] text-[#111]">{step.text}</span>
            </li>
          ))}
        </ol>
      </section>
      {confirming ? (
        <div role="alert" className="flex flex-col gap-3 rounded-[12px] bg-[#f5f5f5] p-[14px]">
          <p className="text-[13px] text-[#4a4a4a]">
            Refund {amount} to {transaction.label}? {transaction.customer.name} gets the money back in 1–3 working days. This cannot be undone.
          </p>
          <ModalActions>
            <Button variant="secondary" onClick={() => setConfirming(false)}>
              Keep payment
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                setConfirming(false)
                onRefund(transaction)
              }}
            >
              Refund {amount}
            </Button>
          </ModalActions>
        </div>
      ) : (
        <ModalActions>
          <Button variant="secondary" icon={downloadIcon} onClick={() => downloadCsv(`receipt-${transaction.ref}.csv`, receiptCsvRows(transaction))}>
            Download receipt
          </Button>
          {transaction.status === 'successful' && (
            <Button variant="secondary" icon={returnsIcon} onClick={() => setConfirming(true)}>
              Refund
            </Button>
          )}
        </ModalActions>
      )}
    </Drawer>
  )
}

export default PaymentDrawer

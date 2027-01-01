import { Link } from 'react-router'
import downloadIcon from '../../assets/payments/download-thin-16.svg'
import { downloadCsv } from '../../data/csv'
import { customerId } from '../../data/customers'
import { formatMoney, receiptCsvRows, statusLabel, transactionStatuses } from '../../data/payments'
import Button from '../Button'
import Drawer from '../Drawer'
import { ModalActions, ModalRow } from '../Modal'
import StatusPill from '../StatusPill'
import { card, textLink } from '../styles'

// One order's payment in full. Refunds are made from the order itself, where the items being returned are chosen.
function PaymentDrawer({ transaction, onClose }) {
  const named = transaction.reference !== '—'
  return (
    <Drawer width="w-[440px]" title={named ? transaction.reference : transaction.order} subtitle={`Payment for order ${transaction.order} · ${transaction.when}`} onClose={onClose}>
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="text-[30px] font-semibold text-[#111]">{formatMoney(transaction.amount)}</span>
        <StatusPill tone={transactionStatuses[transaction.status].tone}>{transaction.status === 'successful' ? 'Paid' : statusLabel(transaction)}</StatusPill>
      </div>
      <section className={`${card} flex flex-col gap-4 p-6`}>
        <h3 className="text-[16px] font-semibold text-[#111]">Payment</h3>
        <ModalRow label="Method">{transaction.method}</ModalRow>
        <ModalRow label="Reference">{named ? transaction.reference : 'None yet'}</ModalRow>
        <ModalRow label="Order">
          <Link to={`/admin/orders/${transaction.order}`} className={textLink}>
            {transaction.order}
          </Link>
        </ModalRow>
        <ModalRow label="Customer">
          <Link to={`/admin/customers/${customerId(transaction.customer)}`} className={textLink}>
            {transaction.customer}
          </Link>
        </ModalRow>
        {transaction.refunded > 0 && (
          <ModalRow label="Refunded" tone="text-[#b42318]">
            – {formatMoney(transaction.refunded)}
          </ModalRow>
        )}
      </section>
      <p className="text-[13px] text-[#4a4a4a]">To refund this payment or see everything that happened, open the order.</p>
      <ModalActions>
        <Button variant="secondary" icon={downloadIcon} onClick={() => downloadCsv(`payment-${transaction.order}.csv`, receiptCsvRows(transaction))}>
          Download receipt
        </Button>
        <Button to={`/admin/orders/${transaction.order}`}>Open order</Button>
      </ModalActions>
    </Drawer>
  )
}

export default PaymentDrawer

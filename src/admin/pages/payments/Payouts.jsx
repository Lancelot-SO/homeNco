import Button from '../../components/Button'
import PageHeader from '../../components/PageHeader'
import { card } from '../../components/styles'

// Payouts are Paystack's record of the money it sends to the bank, so there is nothing to list until it is connected.
function Payouts() {
  return (
    <>
      <PageHeader title="Payouts">Money Paystack sends to your bank.</PageHeader>
      <div className={`${card} flex flex-col items-start gap-3 p-6`}>
        <h2 className="text-[16px] font-semibold text-[#111]">No payouts yet</h2>
        <p className="max-w-[560px] text-[14px] text-[#4a4a4a]">
          Payouts start once Paystack is connected. Each working day’s payments, less Paystack’s fees, will be sent to your bank the next working day and listed here.
        </p>
        <Button variant="secondary" to="/admin/payments">
          Back to payments
        </Button>
      </div>
    </>
  )
}

export default Payouts

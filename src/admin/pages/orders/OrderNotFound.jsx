import Button from '../../components/Button'
import PageHeader from '../../components/PageHeader'
import { card } from '../../components/styles'

// Shown when the address names an order or return the admin does not have.
function OrderNotFound({ title, back = '/admin/orders', backLabel = 'Back to orders', children }) {
  return (
    <>
      <PageHeader title={title}>{children}</PageHeader>
      <div className={`${card} flex flex-col items-start gap-4 p-6`}>
        <p className="text-[14px] text-[#4a4a4a]">Check the number, or find it in the list.</p>
        <Button to={back}>{backLabel}</Button>
      </div>
    </>
  )
}

export default OrderNotFound

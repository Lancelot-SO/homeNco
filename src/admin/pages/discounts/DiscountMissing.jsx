import Button from '../../components/Button'
import PageHeader from '../../components/PageHeader'

// Shown when the address names a discount code that does not exist (or was made before a reload).
function DiscountMissing({ code }) {
  return (
    <PageHeader title="Discount not found" actions={<Button to="/admin/discounts">Back to discounts</Button>}>
      There is no discount with the code {code}.
    </PageHeader>
  )
}

export default DiscountMissing

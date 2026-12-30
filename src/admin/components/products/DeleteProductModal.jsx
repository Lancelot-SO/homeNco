import { useState } from 'react'
import eyeIcon from '../../assets/icons/eye-16.svg'
import trashIcon from '../../assets/products/trash-white-16.svg'
import Button from '../Button'
import Field from '../Field'
import Modal, { ModalActions } from '../Modal'
import { productStock } from '../../data/products'

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`

// Asks before a product is removed for good, and offers archiving as the gentler choice.
function DeleteProductModal({ product, onClose, onArchive, onDelete }) {
  const [typed, setTyped] = useState('')
  const variants = product.variants.length
  const openOrders = product.openOrders ?? productStock(product).reserved
  const reviews = product.reviews ?? 0
  const confirmed = typed.trim() === 'DELETE'

  const submit = (event) => {
    event.preventDefault()
    if (confirmed) onDelete()
  }

  return (
    <Modal title={`Delete ${product.name}?`} subtitle={`This removes the product, its ${plural(variants, 'variant')} and ${plural(product.photos.length, 'photo')}.`} onClose={onClose} width="max-w-[480px]">
      <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
        <div className="flex flex-col gap-1.5 rounded-[12px] bg-[#fcf0ed] p-[14px] text-[13px]">
          <p className="font-semibold text-[#b42318]">This can’t be undone</p>
          <p className="text-[#4a4a4a]">
            {openOrders > 0 ? `${plural(openOrders, 'open order')} include${openOrders === 1 ? 's' : ''} this product. They’ll still be delivered.` : 'No open orders include this product.'}
            {reviews > 0 && ` ${plural(reviews, 'review')} will be removed.`}
          </p>
        </div>
        {product.status !== 'archived' && (
          <div className="flex items-center gap-2.5 rounded-[12px] border border-line p-[14px]">
            <img src={eyeIcon} alt="" className="shrink-0" />
            <div className="flex min-w-0 flex-col gap-0.5">
              <p className="text-[13px] font-semibold text-[#111]">Archive instead</p>
              <p className="text-[12px] text-[#6b6b6b]">Hide it from the store but keep sales history and reviews</p>
            </div>
          </div>
        )}
        <Field label="Type DELETE to confirm" value={typed} onChange={(event) => setTyped(event.target.value)} autoComplete="off" spellCheck={false} inputClassName="rounded-[12px]" />
        <ModalActions>
          {product.status === 'archived' ? (
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
          ) : (
            <Button variant="secondary" onClick={onArchive}>
              Archive
            </Button>
          )}
          <Button type="submit" variant="danger" icon={trashIcon} disabled={!confirmed}>
            Delete product
          </Button>
        </ModalActions>
      </form>
    </Modal>
  )
}

export default DeleteProductModal

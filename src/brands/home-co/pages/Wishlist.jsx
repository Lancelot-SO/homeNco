import { useState } from 'react'
import { useSearchParams } from 'react-router'
import whatsappIcon from '../assets/icons/basket-whatsapp-green-18.svg'
import dropIcon from '../assets/icons/wishlist-price-drop-18.svg'
import { useAccount } from '../account/account'
import AccountShell from '../components/AccountShell'
import MobilePageBar from '../components/MobilePageBar'
import StoreProductCard from '../components/StoreProductCard'
import WishlistEmpty from '../components/WishlistEmpty'
import { priceDropNote, wishlistCard, wishlistWhatsAppLink } from '../data/wishlist'
import Icon from '../../../shared/components/Icon'
import { useCart } from '../../../shared/context/cart'
import { useWishlist } from '../../../shared/context/wishlist'

const button =
  'flex w-full items-center justify-center rounded-[10px] px-5 py-4 text-[15px] leading-[normal] font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:w-auto lg:px-6 lg:py-[14px] lg:text-[14px]'

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`

function Wishlist() {
  const { items } = useWishlist()
  const { addItem } = useCart()
  const { signedIn } = useAccount()
  const [params] = useSearchParams()
  const [status, setStatus] = useState('')

  // `?empty=1` previews the empty state without clearing what is saved.
  if (items.length === 0 || params.get('empty') === '1') {
    return (
      <AccountShell active="wishlist" title="Wishlist" backTo={signedIn ? '/account' : '/'}>
        <WishlistEmpty />
      </AccountShell>
    )
  }

  const cards = items.map(wishlistCard)
  const note = priceDropNote(cards)

  const addAll = () => {
    const available = cards.filter((card) => card.inStock)
    available.forEach((card) => addItem(card))
    const skipped = cards.length - available.length
    setStatus(`${plural(available.length, 'item')} added to your basket.${skipped ? ` ${plural(skipped, 'item')} out of stock ${skipped === 1 ? 'was' : 'were'} left out.` : ''}`)
  }

  const share = async () => {
    const link = window.location.origin + window.location.pathname
    try {
      await navigator.clipboard.writeText(link)
      setStatus('Link to your wishlist copied.')
    } catch {
      setStatus(`Copy this link to share your wishlist: ${link}`)
    }
  }

  return (
    <>
      <MobilePageBar title={`Wishlist (${items.length})`} />
      <div className="flex flex-col gap-5 px-4 pt-2 pb-10 lg:grid lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:gap-8 lg:px-14 lg:pt-10 lg:pb-24">
        <header className="sr-only lg:not-sr-only lg:flex lg:flex-col lg:gap-1.5">
          <h1 className="text-[40px] leading-[1.1] font-semibold tracking-[-0.02em] text-[#111]">Wishlist</h1>
          <p className="text-[15px] leading-[normal] text-[#6b6b6b]">
            {plural(items.length, 'saved item')}
            {note && ` · ${note.count} dropped in price since you saved ${note.count > 1 ? 'them' : 'it'}`}
          </p>
        </header>

        <div className="order-last flex flex-col gap-5 lg:order-none lg:flex-row lg:gap-2.5">
          <button type="button" onClick={share} className={`${button} order-last border border-line bg-white text-[#111] hover:border-[#111] lg:order-none`}>
            Share list
          </button>
          <button type="button" onClick={addAll} className={`${button} bg-brand text-white hover:bg-[#5a2410]`}>
            Add all to basket
          </button>
          <a
            href={wishlistWhatsAppLink(cards)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-[52px] w-full items-center justify-center gap-2.5 rounded-[10px] border-[1.5px] border-[#1daa61] bg-white px-5 text-[15px] leading-[normal] font-semibold whitespace-nowrap text-[#1daa61] transition-colors hover:bg-[#edf7f0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:h-[46px] lg:w-auto lg:px-[18px]"
          >
            <Icon src={whatsappIcon} />
            Order list on WhatsApp
          </a>
        </div>

        <p role="status" className={`order-last text-center text-[13px] leading-[1.5] font-medium break-words text-[#111] lg:order-none lg:col-span-2 lg:text-right lg:text-[14px] ${status ? '' : 'hidden'}`}>
          {status}
        </p>

        {note && (
          <div className="flex items-center gap-3 rounded-[10px] bg-[#edf7f0] p-[14px] text-[13px] leading-[1.5] font-medium text-[#027a48] lg:col-span-2 lg:p-4 lg:text-[14px] lg:leading-[normal]">
            <Icon src={dropIcon} className="hidden lg:block" />
            <p className="lg:hidden">{note.short}</p>
            <p className="hidden lg:block">{note.long}</p>
          </div>
        )}

        <ul className="grid grid-cols-2 gap-x-4 gap-y-5 md:grid-cols-3 lg:col-span-2 lg:max-w-[1328px] lg:grid-cols-4 lg:gap-x-6 lg:gap-y-8">
          {cards.map((card) => (
            <li key={card.slug} className="flex min-w-0">
              <StoreProductCard product={card} className="w-full" />
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}

export default Wishlist

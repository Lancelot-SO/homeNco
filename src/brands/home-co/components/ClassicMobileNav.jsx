import { Link } from 'react-router'
import chatIcon from '../assets/icons/classic-chat-white-22.svg'
import cartIcon from '../assets/icons/classic-tab-cart-20.svg'
import heartIcon from '../assets/icons/classic-tab-heart-20.svg'
import menuIcon from '../assets/icons/classic-tab-menu-20.svg'
import storeIcon from '../assets/icons/classic-tab-store-20.svg'
import userIcon from '../assets/icons/classic-tab-user-20.svg'
import Icon from '../../../shared/components/Icon'
import { whatsappUrl } from '../data/homeClassic'

const tabs = [
  { label: 'Categories', to: '/categories', icon: menuIcon },
  { label: 'Wishlist', to: '/wishlist', icon: heartIcon },
  { label: 'Basket', to: '/cart', icon: cartIcon },
  { label: 'Account', to: '/account', icon: userIcon },
]

// Floating tab bar and WhatsApp button of the previous mobile home layout.
function ClassicMobileNav() {
  return (
    <div className="lg:hidden">
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat with us on WhatsApp"
        className="fixed right-4 bottom-[86px] z-20 rounded-[10px] bg-[#128c4d] p-[13px]"
      >
        <Icon src={chatIcon} />
      </a>
      <nav aria-label="Quick links" className="fixed inset-x-4 bottom-4 z-20 flex items-start justify-between rounded-[10px] border border-line bg-[#f6f5f3] px-2.5 py-2">
        <Link to="/home-classic" aria-current="page" className="flex items-center gap-1.5 rounded-[10px] bg-[#111] py-2.5 pr-4 pl-[14px]">
          {/* The store icon is exported with a dark stroke; invert it for the dark pill. */}
          <Icon src={storeIcon} className="invert" />
          <span className="text-[14px] leading-[1.4] font-medium text-white">Home</span>
        </Link>
        {tabs.map((tab) => (
          <Link key={tab.label} to={tab.to} aria-label={tab.label} className="rounded-full p-2.5">
            <Icon src={tab.icon} />
          </Link>
        ))}
      </nav>
    </div>
  )
}

export default ClassicMobileNav

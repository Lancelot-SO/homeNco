import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import chevronRight from '../assets/icons/menu-chevron-right-18.svg'
import chevronRightWhite from '../assets/icons/menu-chevron-right-white-18.svg'
import closeIcon from '../assets/icons/menu-close-18.svg'
import logo from '../assets/icons/menu-logo-99.svg'
import searchIcon from '../assets/icons/menu-search-18.svg'
import { brands } from '../../brands'
import Icon from '../../../shared/components/Icon'
import { useAccount } from '../account/account'
import { initials } from '../data/account'
import { menuDeal, menuLinks, shopMenu } from '../data/search'

const button = 'flex w-full items-center justify-center rounded-[10px] px-5 py-4 text-[15px] leading-[normal] font-semibold'

// Full-screen navigation opened from the hamburger on mobile.
function MobileMenu({ id, onClose }) {
  const navigate = useNavigate()
  const { user, signedIn, signOut } = useAccount()
  const [query, setQuery] = useState('')

  // The page behind must not scroll while the menu covers it.
  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [])

  const onSignOut = () => {
    onClose()
    navigate('/')
    signOut()
  }

  const onSearch = (event) => {
    event.preventDefault()
    const q = query.trim()
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search')
  }

  return (
    <div id={id} role="dialog" aria-modal="true" aria-label="Menu" className="fixed inset-0 z-50 overflow-y-auto bg-white lg:hidden">
      <div className="flex flex-col gap-5 px-4 pt-2 pb-10">
        <div className="flex items-center justify-between pt-4">
          <Link to="/" onClick={onClose} aria-label="HOME & CO. home" className="flex h-[49.6px] items-center">
            <Icon src={logo} />
          </Link>
          <button type="button" autoFocus aria-label="Close menu" onClick={onClose} className="flex size-10 items-center justify-center rounded-full bg-[#f5f5f5]">
            <Icon src={closeIcon} />
          </button>
        </div>

        <form onSubmit={onSearch} role="search" className="flex items-center gap-2.5 rounded-[10px] bg-[#f5f5f5] px-4 py-[13px]">
          <Icon src={searchIcon} />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search products"
            aria-label="Search products"
            className="min-w-0 flex-1 bg-transparent text-[15px] leading-[1.5] text-[#111] outline-none placeholder:text-[#6b6b6b]"
          />
        </form>

        <ul aria-label="Our stores" className="flex flex-wrap gap-2">
          {brands.map((brand) => {
            const active = brand.id === 'home-co'
            return (
              <li key={brand.id} className="flex">
                <Link
                  to={brand.path}
                  onClick={onClose}
                  aria-current={active ? 'page' : undefined}
                  className={`rounded-[10px] border px-[14px] py-2 text-[13px] leading-[1.5] font-medium whitespace-nowrap ${active ? 'border-brand bg-brand text-white' : 'border-line bg-white text-[#111]'}`}
                >
                  {brand.name}
                </Link>
              </li>
            )
          })}
        </ul>

        <nav aria-label="Categories">
          <ul className="flex flex-col">
            {shopMenu.map((category) => (
              <li key={category.name}>
                <Link to={category.to} className="flex items-center gap-[14px] border-b border-line py-2.5">
                  <img src={category.image} alt="" className="size-12 shrink-0 rounded-[10px] bg-[#f5f5f5] object-cover" />
                  <span className="flex min-w-0 flex-1 flex-col leading-[1.5]">
                    <span className="truncate text-[16px] font-medium text-[#111]">{category.mobileName ?? category.name}</span>
                    <span className="text-[12px] text-[#6b6b6b]">{category.count} products</span>
                  </span>
                  <Icon src={chevronRight} />
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <Link to={menuDeal.to} className="flex items-center gap-3 rounded-[14px] bg-[#111] p-4">
          <span className="flex min-w-0 flex-1 flex-col gap-0.5 leading-[1.5]">
            <span className="text-[12px] font-medium text-[#b3b3b3]">{menuDeal.label}</span>
            <span className="text-[16px] font-semibold text-white">{menuDeal.title}</span>
          </span>
          <Icon src={chevronRightWhite} />
        </Link>

        <nav aria-label="More">
          <ul className="flex flex-col items-start gap-[14px] pt-1">
            {menuLinks.map((link) => (
              <li key={link.label} className="flex">
                <Link to={link.to} className="text-[15px] leading-[1.5] text-[#4a4a4a]">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {signedIn ? (
          <div className="flex flex-col gap-3 rounded-xl border border-line p-4">
            <div className="flex items-center gap-3">
              <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand text-[14px] leading-none font-semibold text-white">
                {initials(user)}
              </span>
              <p className="flex min-w-0 flex-col leading-[1.5]">
                <span className="truncate text-[15px] font-semibold text-[#111]">{user.name || 'Your account'}</span>
                <span className="truncate text-[12px] text-[#6b6b6b]">{user.email}</span>
              </p>
            </div>
            <Link to="/account" className={`${button} bg-brand text-white`}>
              My account
            </Link>
            <button type="button" onClick={onSignOut} className={`${button} border border-line bg-white text-[#111]`}>
              Sign out
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-3 rounded-xl border border-line p-4">
            <p className="text-[14px] leading-[1.5] text-[#4a4a4a]">Sign in for faster checkout, saved addresses and order updates on WhatsApp.</p>
            <Link to="/account" className={`${button} bg-brand text-white`}>
              Sign in
            </Link>
            <Link to="/account/register" className={`${button} border border-line bg-white text-[#111]`}>
              Create account
            </Link>
          </div>
        )}

        <p className="flex items-start justify-between text-[14px] leading-[1.5] whitespace-nowrap text-[#111]">
          <span className="font-medium">Ghana · GHS ₵</span>
          <button type="button" className="font-semibold">
            Change
          </button>
        </p>
      </div>
    </div>
  )
}

export default MobileMenu

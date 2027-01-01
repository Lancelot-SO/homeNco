import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router'
import cartIcon from '../assets/icons/cart.svg'
import chevronDown from '../assets/icons/chevron-down.svg'
import logo from '../assets/icons/logo.svg'
import mobileCartIcon from '../assets/icons/m-cart.svg'
import mobileLogo from '../assets/icons/m-logo.svg'
import mobileSearchIcon from '../assets/icons/m-search.svg'
import menuIcon from '../assets/icons/menu.svg'
import searchIcon from '../assets/icons/search.svg'
import userIcon from '../assets/icons/user.svg'
import { useCart } from '../../../shared/context/cart'
import { useAccount } from '../account/account'
import { initials } from '../data/account'
import { useSiteContent } from '../data/siteContent'
import Icon from '../../../shared/components/Icon'
import MobileMenu from './MobileMenu'
import SearchSuggestions from './SearchSuggestions'
import ShopMenu from './ShopMenu'

const accountLinks = [
  { label: 'My account', to: '/account' },
  { label: 'Orders', to: '/orders' },
  { label: 'Wishlist', to: '/wishlist' },
  { label: 'Settings', to: '/account/settings' },
]

function Header() {
  const { count } = useCart()
  const { user, signedIn, signOut } = useAccount()
  const navigate = useNavigate()
  // The main menu, as set in the admin (Content → Navigation).
  const { menu: navLinks } = useSiteContent()
  const location = useLocation()
  const headerRef = useRef(null)
  const [query, setQuery] = useState('')
  // One overlay at a time: 'shop' (mega menu), 'search' (suggestions), 'account' (signed-in menu) or 'menu' (mobile).
  // It remembers the page it was opened on, so navigating anywhere closes it.
  const [overlay, setOverlay] = useState(null)
  const isOpen = (panel) => overlay?.panel === panel && overlay.key === location.key
  const open = (panel) => setOverlay({ panel, key: location.key })
  const close = () => setOverlay(null)

  const shopOpen = isOpen('shop')
  const menuOpen = isOpen('menu')
  const suggestionsOpen = isOpen('search') && query.trim() !== ''
  const accountOpen = isOpen('account')
  const dropdownOpen = shopOpen || suggestionsOpen

  useEffect(() => {
    if (!dropdownOpen && !menuOpen && !accountOpen) return
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOverlay(null)
    }
    const onPointerDown = (event) => {
      if (!headerRef.current?.contains(event.target)) setOverlay(null)
    }
    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onPointerDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }, [dropdownOpen, menuOpen, accountOpen])

  // Leave for the home page first: signing out on an account page would bounce the visitor to the sign-in screen.
  const onSignOut = () => {
    close()
    navigate('/')
    signOut()
  }

  const onSearch = (event) => {
    event.preventDefault()
    const q = query.trim()
    if (!q) return
    close()
    navigate(`/search?q=${encodeURIComponent(q)}`)
  }

  return (
    <header ref={headerRef} className={`relative ${dropdownOpen || accountOpen ? 'z-40' : ''}`}>
      {/* Scrim over the page; the header row and its dropdowns come later in the DOM, so they stay on top. */}
      {dropdownOpen && <div aria-hidden onClick={close} className="fixed inset-0 hidden bg-[#111]/[0.32] lg:block" />}
      <div className="relative bg-white">
        <div className="mx-auto flex max-w-[1728px] items-center gap-4 px-4 py-[14px] lg:gap-6 lg:px-10 2xl:px-[72px]">
          <button
            type="button"
            className="shrink-0 lg:hidden"
            aria-label="Menu"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => open('menu')}
          >
            <Icon src={menuIcon} />
          </button>

          <div className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
            <Link to="/" aria-label="HOME & CO. home" className="flex h-[55px] w-[110px] items-center lg:h-[75px] lg:w-[150px]">
              <Icon src={logo} mobileSrc={mobileLogo} />
            </Link>
            <p className="hidden text-[11px] font-medium whitespace-nowrap text-muted lg:block">Everything your home needs</p>
          </div>

          <nav aria-label="Main" className="hidden shrink-0 items-center gap-6 lg:flex xl:gap-10">
            {navLinks.map((link) =>
              link.opensMenu ? (
                <button
                  key={link.label}
                  type="button"
                  aria-expanded={shopOpen}
                  aria-controls="shop-menu"
                  onClick={() => (shopOpen ? close() : open('shop'))}
                  className="group flex flex-col items-center gap-2"
                >
                  <span className={`flex items-center gap-1 text-[15px] whitespace-nowrap ${shopOpen || location.pathname.startsWith('/shop') ? 'font-semibold text-brand' : 'font-medium text-ink group-hover:text-brand'}`}>
                    {link.label}
                    <Icon src={chevronDown} className={shopOpen ? 'rotate-180' : ''} />
                  </span>
                  <span className={`h-0.5 rounded-[1px] ${location.pathname.startsWith('/shop') ? 'w-8 bg-brand' : 'w-px'}`} />
                </button>
              ) : (
                <NavLink key={link.label} to={link.to} end className="group flex flex-col items-center gap-2">
                  {({ isActive }) => (
                    <>
                      <span className={`flex items-center gap-1 text-[15px] whitespace-nowrap ${isActive ? 'font-semibold text-brand' : 'font-medium text-ink group-hover:text-brand'}`}>
                        {link.label}
                        {link.hasMenu && <Icon src={chevronDown} />}
                      </span>
                      <span className={`h-0.5 rounded-[1px] ${isActive ? 'w-8 bg-brand' : 'w-px'}`} />
                    </>
                  )}
                </NavLink>
              ),
            )}
          </nav>

          <div className="flex items-center justify-end gap-4 lg:flex-1 lg:gap-[22px]">
            <form onSubmit={onSearch} role="search" className="relative hidden w-[180px] items-center gap-2.5 rounded-full border border-[#e6e6e6] px-[18px] py-[11px] focus-within:border-brand lg:flex xl:w-[260px]">
              <input
                type="search"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value)
                  open('search')
                }}
                onFocus={() => open('search')}
                placeholder="Search products..."
                aria-label="Search products"
                aria-expanded={suggestionsOpen}
                aria-controls="search-suggestions"
                autoComplete="off"
                className="min-w-0 flex-1 bg-transparent text-[14px] leading-[normal] text-ink outline-none placeholder:text-muted"
              />
              <button type="submit" aria-label="Search">
                <Icon src={searchIcon} />
              </button>
              {suggestionsOpen && <SearchSuggestions id="search-suggestions" query={query} />}
            </form>
            <Link to="/search" aria-label="Search" className="lg:hidden">
              <Icon src={mobileSearchIcon} />
            </Link>
            {signedIn ? (
              <div className="relative hidden lg:block">
                <button
                  type="button"
                  aria-label="Your account"
                  aria-expanded={accountOpen}
                  aria-controls="account-menu"
                  onClick={() => (accountOpen ? close() : open('account'))}
                  className="flex size-9 items-center justify-center rounded-full bg-brand text-[13px] leading-none font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                  {initials(user)}
                </button>
                {accountOpen && (
                  <div id="account-menu" className="absolute top-[calc(100%+12px)] right-0 z-10 flex w-[240px] flex-col rounded-[12px] border border-line bg-white py-2 shadow-[0_12px_32px_rgba(17,17,17,0.12)]">
                    <p className="flex flex-col border-b border-line px-4 pt-1.5 pb-3 leading-[1.45]">
                      <span className="truncate text-[14px] font-semibold text-[#111]">{user.name || 'Your account'}</span>
                      <span className="truncate text-[12px] text-[#6b6b6b]">{user.email}</span>
                    </p>
                    {accountLinks.map((link) => (
                      <Link key={link.to} to={link.to} className="px-4 py-2.5 text-[14px] leading-[1.45] text-[#111] hover:bg-[#f5f5f5]">
                        {link.label}
                      </Link>
                    ))}
                    <button type="button" onClick={onSignOut} className="border-t border-line px-4 pt-3 pb-2 text-left text-[14px] leading-[1.45] font-semibold text-brand hover:bg-[#f5f5f5]">
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/account" aria-label="Account" className="hidden lg:block">
                <Icon src={userIcon} />
              </Link>
            )}
            <Link to="/cart" aria-label={`Basket, ${count} items`} className="relative flex shrink-0">
              <Icon src={cartIcon} mobileSrc={mobileCartIcon} />
              {count > 0 && (
                <span className="absolute -top-[5px] left-[13px] flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[9px] leading-none font-bold text-white lg:-top-1.5 lg:left-[14px] lg:h-[18px] lg:min-w-[18px] lg:text-[10px]">
                  {count}
                </span>
              )}
            </Link>
          </div>
        </div>
      </div>

      {shopOpen && <ShopMenu id="shop-menu" />}
      {menuOpen && <MobileMenu id="mobile-menu" onClose={close} />}
    </header>
  )
}

export default Header

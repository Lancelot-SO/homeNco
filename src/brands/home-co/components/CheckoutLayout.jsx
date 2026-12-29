import { useEffect } from 'react'
import { Link, Outlet, useLocation } from 'react-router'
import arrowLeft from '../assets/icons/checkout-arrow-left-14.svg'
import lock from '../assets/icons/checkout-lock-14.svg'
import logo from '../assets/icons/checkout-logo-120.svg'
import mobileLock from '../assets/icons/checkout-m-lock-12.svg'
import mobileArrowLeft from '../assets/icons/m-arrow-left-ink-18.svg'
import Footer from './Footer'
import Icon from '../../../shared/components/Icon'

// What the slim header shows for each checkout step.
const steps = {
  '/checkout/start': { title: 'Checkout', back: '/cart', backLabel: 'Back to basket', secure: false, footer: false },
  '/checkout': { title: 'Checkout', back: '/cart', backLabel: 'Back to basket', secure: true, footer: true },
  '/checkout/review': { title: 'Review order', back: '/checkout', backLabel: 'Back to checkout', secure: true, footer: true },
}

// Slim checkout chrome: a back link, the logo and a "secure" badge instead of the store header.
function CheckoutLayout() {
  const { pathname, hash } = useLocation()
  const step = steps[pathname.replace(/\/+$/, '')] ?? steps['/checkout']

  // Each step starts at the top, unless the link points at a section of it.
  useEffect(() => {
    if (!hash) window.scrollTo(0, 0)
  }, [pathname, hash])

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <header className="lg:border-b lg:border-[#e7e5e1]">
        <div className="mx-auto flex max-w-[1728px] items-center justify-between px-4 pt-[14px] pb-2.5 lg:px-14 lg:py-4">
          <Link
            to="/cart"
            className="hidden items-center gap-2 rounded-[10px] border border-[#e7e5e1] py-[7px] pr-[14px] pl-2.5 text-[14px] leading-[1.4] font-medium text-[#1f1d1a] transition-colors hover:bg-[#f5f5f5] lg:flex"
          >
            <Icon src={arrowLeft} />
            Back to basket
          </Link>
          <Link
            to={step.back}
            aria-label={step.backLabel}
            className="flex size-[38px] items-center justify-center rounded-[10px] bg-[#f5f5f5] transition-colors hover:bg-line lg:hidden"
          >
            <Icon src={mobileArrowLeft} />
          </Link>

          <Link to="/" aria-label="HOME & CO. home" className="hidden h-[60px] w-[120px] items-center lg:flex">
            <Icon src={logo} />
          </Link>
          <p className="text-[15px] leading-[1.35] font-semibold text-[#111] lg:hidden">{step.title}</p>

          <p className="hidden items-center gap-1.5 rounded-[10px] bg-[#ecfdf3] py-[7px] pr-[14px] pl-3 text-[14px] leading-[1.4] font-medium text-[#027a48] lg:flex">
            <Icon src={lock} />
            Secure checkout
          </p>
          {step.secure ? (
            <p className="flex items-center gap-1 rounded-[10px] bg-[#edf7f0] px-2.5 py-1.5 text-[12px] leading-[1.4] text-[#027a48] lg:hidden">
              <Icon src={mobileLock} />
              Secure
            </p>
          ) : (
            <span className="w-[27px] lg:hidden" />
          )}
        </div>
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
      {step.footer && (
        <div className="hidden lg:block">
          <Footer />
        </div>
      )}
    </div>
  )
}

export default CheckoutLayout

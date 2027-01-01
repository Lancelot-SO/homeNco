import { useState } from 'react'
import { Link } from 'react-router'
import logoFooter from '../assets/icons/logo-footer.svg'
import toggleIcon from '../assets/icons/m-footer-toggle.svg'
import mobileLogoFooter from '../assets/icons/m-logo-footer.svg'
import { footerColumns, paymentMethods, socials } from '../data/home'
import { defaultRegion, regionLabel } from '../data/overlays'
import Icon from '../../../shared/components/Icon'
import { subscribe } from '../data/signups'

function ColumnItems({ column }) {
  return (
    <>
      {column.links?.map((link) => (
        <Link key={link.label} to={link.to} className="text-[13px] leading-[1.45] text-[#6b6b6b] hover:text-brand">
          {link.label}
        </Link>
      ))}
      {column.lines?.map((line) => (
        <p key={line} className="text-[13px] leading-[1.45] text-[#6b6b6b]">
          {line}
        </p>
      ))}
    </>
  )
}

// Read once when the shop loads.
const year = new Date().getFullYear()

function Footer({ region = defaultRegion, onOpenRegion }) {
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)

  const [failed, setFailed] = useState('')

  const onSubscribe = async (event) => {
    event.preventDefault()
    const problem = await subscribe(email, 'newsletter')
    setFailed(problem)
    if (problem) return
    setSubscribed(true)
    setEmail('')
  }

  return (
    <footer className="border-t border-line bg-white">
      {/* Mobile: logo and collapsible link groups */}
      <div className="flex flex-col gap-[14px] px-5 pt-11 pb-[150px] lg:hidden">
        <div className="flex h-[54px] w-[108px] items-center">
          <Icon src={mobileLogoFooter} />
        </div>
        {footerColumns.map((column) => (
          <details key={column.title} className="group border-b border-line">
            <summary className="flex cursor-pointer list-none items-start justify-between py-3 text-[14px] leading-[1.4] font-medium text-[#111] [&::-webkit-details-marker]:hidden">
              {column.title}
              <Icon src={toggleIcon} className="mt-1 transition-transform group-open:rotate-45" />
            </summary>
            <div className="flex flex-col items-start gap-2.5 pb-4">
              <ColumnItems column={column} />
            </div>
          </details>
        ))}
        <button type="button" onClick={onOpenRegion} aria-haspopup="dialog" aria-label={`Region and currency: ${regionLabel(region)}`} className="mt-1.5 self-start rounded-[4px] text-[12px] leading-[1.4] text-[#6b6b6b] hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
          {regionLabel(region)} ▾
        </button>
      </div>

      {/* Desktop */}
      <div className="mx-auto hidden max-w-[1728px] flex-col gap-10 px-10 pt-14 pb-8 lg:flex 2xl:px-14">
        <div className="flex items-start justify-between gap-10">
          <div className="flex flex-col items-start gap-[14px]">
            <div className="flex h-9 w-[72px] items-center">
              <Icon src={logoFooter} />
            </div>
            <p className="max-w-[330px] text-[13px] leading-[1.45] text-[#6b6b6b]">
              Everything your home needs kitchen, dining and home essentials delivered across Ghana.
            </p>
            <div className="flex items-center gap-2">
              <p className="text-[12px] leading-[1.4] text-[#6b6b6b]">Follow us</p>
              {socials.map((social) => (
                <a key={social} href="#" className="rounded-full px-2 py-1.5 text-[11px] leading-none font-semibold tracking-[0.06em] text-[#111] hover:text-brand">
                  {social}
                </a>
              ))}
            </div>
          </div>

          <form onSubmit={onSubscribe} className="flex flex-col items-start gap-2.5">
            <label htmlFor="newsletter-email" className="text-[15px] leading-[1.35] font-semibold text-[#111]">
              Newsletter
            </label>
            <p className="text-[13px] leading-[1.45] whitespace-nowrap text-[#6b6b6b]" aria-live="polite">
              {failed || (subscribed ? 'Thanks, you’re on the list.' : 'New arrivals, restocks and offers. No spam.')}
            </p>
            <div className="flex w-[380px] items-center justify-between gap-2 rounded-[10px] border border-[#d9d9d9] bg-white py-1 pr-1 pl-[14px] focus-within:border-brand">
              <input
                id="newsletter-email"
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Your email address"
                className="min-w-0 flex-1 bg-transparent text-[14px] leading-[1.45] text-ink outline-none placeholder:text-[#6b6b6b]"
              />
              <button type="submit" className="rounded-[10px] bg-brand px-4 py-2.5 text-[13px] leading-[normal] font-semibold whitespace-nowrap text-white hover:bg-[#5a2410]">
                Subscribe
              </button>
            </div>
          </form>
        </div>

        <div className="flex items-start justify-between gap-8 border-t border-line pt-8">
          {footerColumns.map((column) => (
            <div key={column.title} className="flex flex-col items-start gap-2.5">
              <p className="text-[15px] leading-[1.35] font-semibold text-[#111]">{column.title}</p>
              <ColumnItems column={column} />
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between gap-6 border-t border-line pt-6 text-[12px] leading-[1.4] whitespace-nowrap text-[#6b6b6b]">
          <div className="flex items-center gap-1.5">
            <p>Payment methods</p>
            {paymentMethods.map((method) => (
              <span key={method} className="rounded px-2 py-1 text-[11px] leading-none font-semibold text-[#111]">
                {method}
              </span>
            ))}
          </div>
          <p>© {year} HOME &amp; CO. All rights reserved.</p>
          <button type="button" onClick={onOpenRegion} aria-haspopup="dialog" aria-label={`Region and currency: ${regionLabel(region)}`} className="rounded-[4px] hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
            {regionLabel(region)} ▾
          </button>
        </div>
      </div>
    </footer>
  )
}

export default Footer

import { useState } from 'react'
import { Link } from 'react-router'
import { brands } from '../../brands'
import MobilePageBar from '../components/MobilePageBar'
import StoreProductCard from '../components/StoreProductCard'
import { storeNotes, waitlistCount, whileYouWait } from '../data/comingSoon'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
// A phone number: optional +, then 9 to 15 digits (spaces and dashes allowed).
const isPhone = (value) => /^\+?[\d\s-]+$/.test(value) && value.replace(/\D/g, '').length >= 9 && value.replace(/\D/g, '').length <= 15

function WaitlistForm() {
  const [contact, setContact] = useState('')
  const [error, setError] = useState('')
  const [joined, setJoined] = useState(false)

  const submit = (event) => {
    event.preventDefault()
    const value = contact.trim()
    if (!value) return setError('Enter your email or WhatsApp number.')
    if (!emailPattern.test(value) && !isPhone(value)) return setError('Enter a valid email or WhatsApp number.')
    setError('')
    setJoined(true)
  }

  const count = (waitlistCount + (joined ? 1 : 0)).toLocaleString('en-US')

  return (
    <>
      {joined ? (
        <p role="status" className="w-full rounded-[10px] bg-[#262626] px-4 py-[14px] text-[14px] leading-[1.5] text-white lg:w-auto lg:px-5 lg:py-[15px] lg:text-[15px]">
          You’re on the list. We’ll message {contact.trim()} the day it opens.
        </p>
      ) : (
        <form onSubmit={submit} noValidate className="flex w-full flex-col gap-[14px] lg:w-auto lg:flex-row lg:flex-wrap lg:gap-2.5">
          <label className="sr-only" htmlFor="waitlist-contact">Email or WhatsApp number</label>
          <input
            id="waitlist-contact"
            type="text"
            inputMode="email"
            autoComplete="email"
            value={contact}
            onChange={(event) => {
              setContact(event.target.value)
              setError('')
            }}
            placeholder="Email or WhatsApp number"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'waitlist-error' : undefined}
            className="w-full rounded-[10px] bg-[#262626] px-4 py-[14px] text-[14px] leading-[1.5] text-white outline-none placeholder:text-[#b3b3b3] focus-visible:ring-2 focus-visible:ring-white lg:w-[233px] lg:px-5 lg:py-[15px] lg:text-[15px]"
          />
          <button
            type="submit"
            className="rounded-[10px] bg-white px-6 py-[14px] text-[15px] leading-[1.5] font-semibold whitespace-nowrap text-[#111] transition-colors hover:bg-line lg:py-[15px]"
          >
            Join the waitlist
          </button>
          {error && (
            <p id="waitlist-error" role="alert" className="text-[13px] leading-[1.5] text-[#ff9c8f] lg:w-full">
              {error}
            </p>
          )}
        </form>
      )}
      <p className="text-[12px] leading-[1.5] font-medium text-[#b3b3b3] lg:text-[13px]">
        <span className="lg:hidden">{count} people waiting</span>
        <span className="hidden lg:inline">{count} people are waiting · No spam, one message when we launch.</span>
      </p>
    </>
  )
}

function Stores() {
  return (
    <section className="flex flex-col gap-2.5 lg:h-[560px] lg:w-[440px] lg:shrink-0 lg:justify-center lg:gap-4 lg:rounded-xl lg:border lg:border-line lg:p-8">
      <h2 className="text-[17px] leading-[1.5] font-semibold text-[#111] lg:text-[22px]">One account, every store</h2>
      <p className="hidden text-[15px] leading-[1.5] text-[#4a4a4a] lg:block">
        Your HOME &amp; CO. account works at Nev Gray and Miss Keela too: same login, addresses and MoMo. The new collection will join them.
      </p>
      <ul className="flex flex-col gap-2.5 lg:gap-4">
        {brands.map((brand) => (
          <li key={brand.id}>
            <Link to={brand.path} className="flex items-center gap-3 rounded-[14px] border border-line p-[14px] leading-[1.5] transition-colors hover:border-[#111]">
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-[15px] font-semibold text-[#111]">{brand.name}</span>
                <span className="text-[12px] text-[#6b6b6b]">{storeNotes[brand.id]}</span>
              </span>
              <span className="text-[13px] font-semibold text-[#111]">Shop</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

function ComingSoon() {
  return (
    <>
      <MobilePageBar title="Coming soon" />
      <div className="mx-auto flex max-w-[1728px] flex-col gap-[18px] px-4 pt-2 pb-10 lg:gap-7 lg:px-10 lg:pt-10 lg:pb-24 2xl:px-14">
        <div className="flex flex-col gap-[18px] lg:flex-row lg:gap-6">
          <section className="flex min-w-0 flex-col items-start gap-[14px] rounded-[14px] bg-[#111] p-6 lg:h-[560px] lg:flex-1 lg:justify-center lg:gap-5 lg:p-14">
            <p className="text-[12px] leading-[1.5] font-semibold text-[#b3b3b3] lg:text-[14px]">New collection</p>
            <h1 className="text-[30px] leading-[1.15] font-semibold tracking-[-0.015em] text-white lg:max-w-[560px] lg:text-[52px] lg:leading-[1.1] lg:tracking-[-0.02em]">
              New collection, opening soon
            </h1>
            <p className="text-[14px] leading-[1.5] text-[#b3b3b3] lg:max-w-[520px] lg:text-[17px]">
              <span className="lg:hidden">Join the waitlist and we’ll message you the day we open. Early access for the first 500.</span>
              <span className="hidden lg:inline">
                We’re adding a new product line to the HOME &amp; CO. family. Join the waitlist and we’ll message you the day it opens, with
                early access for the first 500.
              </span>
            </p>
            <WaitlistForm />
          </section>
          <Stores />
        </div>

        <section className="hidden flex-col gap-6 pt-6 lg:flex">
          <h2 className="text-[28px] leading-[1.1] font-semibold tracking-[-0.02em] text-[#111]">While you wait, shop HOME &amp; CO.</h2>
          <div className="grid max-w-[1328px] grid-cols-4 gap-x-6 gap-y-8">
            {whileYouWait.map((product) => (
              <StoreProductCard key={product.slug} product={product} />
            ))}
          </div>
        </section>
      </div>
    </>
  )
}

export default ComingSoon

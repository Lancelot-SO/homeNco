import { Link, useLocation } from 'react-router'
import { accountPerks, authTabs } from '../data/auth'
import MobilePageBar from './MobilePageBar'

// Sign in / Create account switch at the top of the two tabbed screens.
function AuthTabs({ active }) {
  // Keeps the page to return to (set by AccountGate) when switching tabs.
  const { state } = useLocation()
  return (
    <nav aria-label="Account" className="flex w-full gap-1 rounded-[10px] bg-[#f5f5f5] p-1 lg:bg-[#f6f5f3]">
      {authTabs.map((tab) => {
        const current = tab.id === active
        return (
          <Link
            key={tab.id}
            to={tab.to}
            replace
            state={state}
            aria-current={current ? 'page' : undefined}
            className={`flex-1 rounded-[10px] py-2.5 text-center text-[14px] leading-[1.5] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:leading-[normal] ${current ? 'bg-white font-semibold text-[#111] lg:text-[#1f1d1a]' : 'font-medium text-[#6b6b6b] hover:text-[#111] lg:text-[#5b5853]'}`}
          >
            {tab.label}
          </Link>
        )
      })}
    </nav>
  )
}

// Frame for the sign-in and create-account screens: photo panel with the account perks (desktop) beside the form.
// `copyClass` places (from the panel's bottom edge) and sizes the perks card as each frame draws it; `formClass` sets the form's desktop width.
export function AuthTabbedLayout({ active, barTitle, image, panelTitle, copyClass, formClass, title, intro, children }) {
  return (
    <>
      <MobilePageBar title={barTitle} backTo="/" />
      <div className="mx-auto flex max-w-[1728px] px-4 pt-2 pb-10 lg:gap-16 lg:px-14 lg:pt-10 lg:pb-24">
        <div className="relative hidden h-[760px] w-[38.37%] max-w-[620px] shrink-0 overflow-hidden rounded-[14px] bg-tile lg:block">
          <img src={image} alt="" className="absolute inset-0 size-full object-cover" />
          <div className={`absolute left-1/2 flex -translate-x-1/2 flex-col gap-[14px] rounded-[14px] bg-white p-5 text-[#111] ${copyClass}`}>
            <p className="leading-[normal] font-medium">
              {/* The frame's line break is kept where there is room for it. */}
              {panelTitle.map((line) => (
                <span key={line} className="xl:block">
                  {line}{' '}
                </span>
              ))}
            </p>
            <ul className="flex flex-col gap-[14px] text-[16px] leading-[normal]">
              {accountPerks.map((perk) => (
                <li key={perk}>{perk}</li>
              ))}
            </ul>
          </div>
        </div>
        <div className="flex min-w-0 flex-1 flex-col lg:min-h-[760px] lg:justify-center">
          <div className={`flex w-full flex-col gap-5 ${formClass}`}>
            <AuthTabs active={active} />
            <div className="flex flex-col gap-1.5 lg:gap-5">
              <h1 className="text-[28px] leading-[1.15] font-semibold tracking-[-0.42px] text-[#111] lg:text-[32px] lg:leading-[normal] lg:font-medium lg:tracking-normal lg:text-[#1f1d1a]">{title}</h1>
              <p className="text-[15px] leading-[1.5] text-[#4a4a4a] lg:text-[#5b5853]">{intro}</p>
            </div>
            {children}
          </div>
        </div>
      </div>
    </>
  )
}

// Frame for the single-task screens (reset, new password, WhatsApp code): plain photo beside a short form.
export function AuthSimpleLayout({ barTitle, backTo, image, imageHeight = 'lg:h-[640px]', children }) {
  return (
    <>
      <MobilePageBar title={barTitle} backTo={backTo} />
      <div className="mx-auto flex max-w-[1728px] items-center px-4 pt-2 pb-10 lg:gap-14 lg:px-14 lg:pt-10 lg:pb-24">
        <div className={`relative hidden w-[38.37%] max-w-[620px] shrink-0 overflow-hidden rounded-[14px] bg-tile lg:block ${imageHeight}`}>
          <img src={image} alt="" className="absolute inset-0 size-full object-cover" />
        </div>
        <div className="flex min-w-0 flex-1 flex-col items-start gap-[18px]">{children}</div>
      </div>
    </>
  )
}

export function AuthSimpleHeading({ title, children, small = false }) {
  return (
    <>
      <h1 className={`leading-[1.15] font-semibold text-[#111] lg:text-[40px] lg:leading-[1.1] lg:tracking-[-0.8px] ${small ? 'text-[26px] tracking-[-0.39px]' : 'text-[28px] tracking-[-0.42px]'}`}>
        {title}
      </h1>
      <p className="max-w-[520px] text-[15px] leading-[1.5] text-[#4a4a4a] lg:text-[16px]">{children}</p>
    </>
  )
}

// "or" rule between the form and the other ways to sign in.
export function AuthDivider() {
  return (
    <div className="flex items-center gap-3 text-[13px] leading-[1.5] text-[#6b6b6b] lg:leading-[normal] lg:text-[#7a7772]">
      <span className="h-px flex-1 bg-line lg:bg-[#e7e5e1]" />
      or
      <span className="h-px flex-1 bg-line lg:bg-[#e7e5e1]" />
    </div>
  )
}

// Green confirmation / information note.
export function AuthNote({ children, className = 'rounded-[14px]', ...props }) {
  return (
    <div {...props} className={`w-full bg-[#edf7f0] p-[14px] text-[13px] leading-[1.5] font-medium text-[#027a48] lg:p-4 lg:text-[14px] ${className}`}>
      {children}
    </div>
  )
}

import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import MobilePageBar from './MobilePageBar'
import PolicyHelpCard from './PolicyHelpCard'
import PolicySection from './PolicySection'

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

// Scroll position for the 'On this page' list. The current section is the last one whose heading has reached
// the top 30% of the window; a section opened by its #link stays current until the reader scrolls on.
function usePolicySections(ids) {
  const { pathname, hash, key } = useLocation()
  const target = decodeURIComponent(hash.slice(1))
  const [current, setCurrent] = useState(ids[0])
  const [appliedKey, setAppliedKey] = useState(null)
  if (key !== appliedKey) {
    setAppliedKey(key)
    if (ids.includes(target)) setCurrent(target)
  }

  const held = useRef(false)
  const idList = ids.join(' ')
  useEffect(() => {
    const order = idList.split(' ')
    const reached = new Set()
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => (entry.isIntersecting || entry.boundingClientRect.top < 0 ? reached.add(entry.target.id) : reached.delete(entry.target.id)))
        if (!held.current) setCurrent(order.findLast((id) => reached.has(id)) ?? order[0])
      },
      { rootMargin: '0px 0px -70% 0px' },
    )
    order.forEach((id) => {
      const section = document.getElementById(id)
      if (section) observer.observe(section)
    })
    return () => observer.disconnect()
  }, [idList])

  // Opens the page at its #section (or at the top) and scrolls there when a link to a section is used.
  const arrived = useRef(null)
  useEffect(() => {
    const firstVisit = arrived.current !== pathname
    arrived.current = pathname
    const section = target ? document.getElementById(target) : null
    if (!section) {
      if (firstVisit) window.scrollTo(0, 0)
      return undefined
    }
    const still = firstVisit || window.matchMedia('(prefers-reduced-motion: reduce)').matches
    held.current = true
    const release = () => {
      held.current = false
    }
    // Held while the page scrolls there by itself: until the reader scrolls on, or shortly after the scroll
    // has ended (the observer reports a moment later), or two seconds at most.
    let timer = setTimeout(release, 2000)
    const settle = () => {
      clearTimeout(timer)
      timer = setTimeout(release, 300)
    }
    const inputs = ['wheel', 'touchmove', 'keydown', 'mousedown']
    inputs.forEach((type) => window.addEventListener(type, release, { passive: true }))
    window.addEventListener('scrollend', settle, { once: true })
    section.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' })
    return () => {
      clearTimeout(timer)
      inputs.forEach((type) => window.removeEventListener(type, release))
      window.removeEventListener('scrollend', settle)
      release()
    }
  }, [pathname, target, key])

  return ids.includes(current) ? current : ids[0]
}

// Shared frame of the policy pages: title block, "On this page" list (desktop), the sections and the help card.
function PolicyPage({ policy }) {
  const listed = policy.sections.filter((section) => !section.highlight)
  const current = usePolicySections(listed.map((section) => section.id))

  return (
    <>
      <MobilePageBar title={policy.barTitle} backTo="/" />
      <div className="flex flex-col gap-5 px-4 pt-2 pb-10 lg:gap-0 lg:p-0">
        <header className="flex flex-col gap-2 rounded-[12px] border border-line bg-white p-5 lg:gap-4 lg:rounded-none lg:border-x-0 lg:px-14 lg:pt-16 lg:pb-14">
          <nav aria-label="Breadcrumb" className="hidden text-[13px] leading-[normal] text-[#7a7772] lg:block">
            <Link to="/" className={`transition-colors hover:text-brand ${focusRing}`}>
              Home
            </Link>{' '}
            / <span aria-current="page">{policy.title}</span>
          </nav>
          <h1 className="text-[28px] leading-[1.18] font-semibold tracking-[-0.01em] text-[#111] lg:text-[40px] lg:leading-[1.12] lg:font-medium lg:tracking-[-0.015em] lg:text-[#1f1d1a]">
            {policy.title}
          </h1>
          <p className="text-[15px] leading-[1.55] text-[#4a4a4a] lg:max-w-[720px] lg:text-[18px] lg:leading-[1.5] lg:text-[#5b5853]">{policy.intro}</p>
          <p className="text-[12px] leading-[1.55] text-[#6b6b6b] lg:text-[13px] lg:leading-[normal] lg:text-[#7a7772]">{policy.updated}</p>
        </header>

        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:gap-20 lg:px-14 lg:pt-16 lg:pb-24">
          <aside className="sticky top-6 hidden w-[260px] shrink-0 flex-col gap-[14px] lg:flex">
            <nav aria-labelledby="policy-contents" className="flex flex-col gap-[14px]">
              <h2 id="policy-contents" className="text-[12px] leading-[normal] font-semibold text-[#7a7772]">
                On this page
              </h2>
              <ul className="flex flex-col gap-[14px]">
                {listed.map((section) => {
                  const active = section.id === current
                  return (
                    <li key={section.id} className="flex">
                      <Link
                        to={{ hash: `#${section.id}` }}
                        replace
                        aria-current={active ? 'location' : undefined}
                        className={`text-[14px] leading-[normal] transition-colors hover:text-[#1f1d1a] ${focusRing} ${active ? 'font-semibold text-[#1f1d1a]' : 'text-[#5b5853]'}`}
                      >
                        {section.title}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </nav>
            <PolicyHelpCard id="policy-help-side" className="flex" />
          </aside>

          <div className="flex min-w-0 flex-col gap-6 lg:flex-1 lg:gap-11">
            {policy.sections.map((section) => (
              <PolicySection key={section.id} section={section} />
            ))}
            {policy.related && (
              <nav aria-label="Related pages" className="flex flex-wrap gap-x-5 gap-y-2 border-t border-line pt-5 text-[14px] leading-[1.55] lg:border-t-0 lg:pt-0">
                {policy.related.map((link) => (
                  <Link key={link.to} to={link.to} className={`font-medium text-brand underline underline-offset-2 hover:no-underline ${focusRing}`}>
                    {link.label}
                  </Link>
                ))}
              </nav>
            )}
          </div>

          <PolicyHelpCard id="policy-help" className="flex lg:hidden" />
        </div>
      </div>
    </>
  )
}

export default PolicyPage

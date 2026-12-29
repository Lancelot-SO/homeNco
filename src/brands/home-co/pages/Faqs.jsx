import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router'
import FaqItem from '../components/FaqItem'
import MobilePageBar from '../components/MobilePageBar'
import { defaultCategory, faqCategories, faqCopy, faqs, faqWhatsAppLink, popularSearches, searchFaqs } from '../data/faqs'

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'
const linkClass = `rounded-sm font-medium text-brand underline underline-offset-2 hover:text-[#5a2410] ${focusRing}`

const findFaq = (hash) => faqs.find((item) => item.id === decodeURIComponent(hash.replace(/^#/, '')))
const categoryTitle = (id) => faqCategories.find((category) => category.id === id)?.title

function Faqs() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { hash } = useLocation()
  const navigate = useNavigate()
  const query = searchParams.get('q') ?? ''
  const searching = query.trim() !== ''

  // `#question-id` opens that question in its topic; otherwise the first delivery question is open, as drawn.
  const linked = findFaq(hash)
  const [category, setCategory] = useState(linked?.category ?? defaultCategory)
  const [openIds, setOpenIds] = useState(() => [linked?.id ?? faqs.find((item) => item.category === defaultCategory).id])
  const [appliedHash, setAppliedHash] = useState(hash)
  if (hash !== appliedHash) {
    setAppliedHash(hash)
    if (linked) {
      setCategory(linked.category)
      if (!openIds.includes(linked.id)) setOpenIds([...openIds, linked.id])
    }
  }

  useEffect(() => {
    const target = searching ? undefined : findFaq(hash)
    if (target) document.getElementById(target.id)?.scrollIntoView({ block: 'start' })
  }, [hash, searching])

  const setQuery = (value) => setSearchParams(value ? { q: value } : {}, { replace: true, preventScrollReset: true })

  const chooseCategory = (id) => {
    setCategory(id)
    if (searching || hash) navigate('/faqs', { replace: true, preventScrollReset: true })
  }

  const toggle = (id) => setOpenIds((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]))

  const results = searching ? searchFaqs(query) : faqs.filter((item) => item.category === category)
  const heading = searching ? `${results.length} ${results.length === 1 ? 'result' : 'results'} for “${query.trim()}”` : categoryTitle(category)

  return (
    <>
      <MobilePageBar title={faqCopy.pageTitle} />
      <div className="flex flex-col gap-[18px] px-4 pt-2 pb-10 lg:gap-8 lg:px-14 lg:pt-10 lg:pb-24">
        <section aria-labelledby="faq-title" className="flex flex-col gap-[18px] lg:items-center lg:gap-[14px] lg:rounded-[12px] lg:border lg:border-line lg:p-12">
          <h1 id="faq-title" className="text-[28px] leading-[1.15] font-semibold tracking-[-0.015em] text-[#111] lg:text-[44px] lg:leading-[1.1] lg:tracking-[-0.02em]">
            {faqCopy.title}
          </h1>
          <form role="search" onSubmit={(event) => event.preventDefault()} className="w-full lg:w-[560px] lg:max-w-full">
            <label htmlFor="faq-search" className="sr-only">
              {faqCopy.searchLabel}
            </label>
            {/* The placeholder is the short mobile wording until `lg`, where the wider field fits the example. */}
            <input
              id="faq-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={faqCopy.searchPlaceholderShort}
              autoComplete="off"
              className="w-full rounded-[10px] bg-[#f5f5f5] px-4 py-[13px] text-[15px] leading-[1.5] text-[#111] outline-none placeholder:text-[#6b6b6b] focus-visible:ring-2 focus-visible:ring-brand lg:hidden"
            />
            <input
              type="search"
              aria-label={faqCopy.searchLabel}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={faqCopy.searchPlaceholder}
              autoComplete="off"
              className="hidden w-full rounded-[10px] border border-line bg-white px-5 py-4 text-[15px] leading-[1.5] text-[#111] outline-none placeholder:text-[#6b6b6b] focus-visible:border-brand focus-visible:ring-1 focus-visible:ring-brand lg:block"
            />
          </form>
          <ul aria-label="Topics" className="flex flex-wrap gap-2 lg:justify-center">
            {faqCategories.map((item) => {
              const active = !searching && item.id === category
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => chooseCategory(item.id)}
                    className={`rounded-[10px] border px-[14px] py-2 text-[13px] leading-[1.5] font-medium transition-colors lg:px-4 lg:py-[9px] ${active ? 'border-brand bg-brand text-white' : 'border-line bg-white text-[#111] hover:bg-[#f5f5f5]'} ${focusRing}`}
                  >
                    {item.label}
                  </button>
                </li>
              )
            })}
          </ul>
        </section>

        <div className="lg:flex lg:items-start lg:gap-14">
          <nav aria-label="FAQ topics" className="hidden w-[240px] shrink-0 lg:block">
            <ul className="flex flex-col gap-1">
              {faqCategories.map((item) => {
                const active = !searching && item.id === category
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      aria-current={active ? 'true' : undefined}
                      onClick={() => chooseCategory(item.id)}
                      className={`w-full rounded-[10px] px-[14px] py-2.5 text-left text-[15px] leading-[1.5] transition-colors ${active ? 'bg-[#f5f5f5] font-semibold text-[#111]' : 'text-[#4a4a4a] hover:bg-[#fafafa]'} ${focusRing}`}
                    >
                      {item.title}
                    </button>
                  </li>
                )
              })}
            </ul>
          </nav>

          <section aria-labelledby="faq-list-title" className="min-w-0 flex-1">
            <h2 id="faq-list-title" aria-live="polite" className={`text-[24px] leading-[1.5] font-semibold text-[#111] ${searching ? 'max-lg:text-[17px]' : 'max-lg:sr-only'}`}>
              {heading}
            </h2>
            {results.map((item) => (
              <FaqItem key={item.id} item={item} open={openIds.includes(item.id)} onToggle={() => toggle(item.id)} eyebrow={searching ? categoryTitle(item.category) : undefined} />
            ))}
            {results.length === 0 && (
              <div className="flex flex-col gap-3 border-b border-line py-5 text-[15px] leading-[1.55] text-[#4a4a4a]">
                <p className="text-[17px] leading-[normal] font-semibold text-[#111]">{faqCopy.noResultsTitle}</p>
                <p>
                  {faqCopy.noResultsText}{' '}
                  <Link to="/contact" className={linkClass}>
                    Contact us
                  </Link>{' '}
                  or{' '}
                  <a href={faqWhatsAppLink} target="_blank" rel="noreferrer" className={linkClass}>
                    chat on WhatsApp
                  </a>
                  .
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[13px] text-[#6b6b6b]">{faqCopy.popularLabel}:</span>
                  {popularSearches.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => setQuery(term)}
                      className={`rounded-[10px] border border-line bg-white px-3 py-[7px] text-[12px] leading-[1.5] font-medium text-[#111] transition-colors hover:bg-[#f5f5f5] ${focusRing}`}
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>

        <section aria-labelledby="faq-help-title" className="flex flex-col gap-2 rounded-[14px] bg-[#111] p-[18px] lg:flex-row lg:items-center lg:gap-6 lg:p-8">
          <div className="flex min-w-0 flex-1 flex-col gap-2 leading-[1.5] lg:gap-1.5">
            <h2 id="faq-help-title" className="text-[18px] font-semibold text-white lg:text-[24px]">
              {faqCopy.help.title}
            </h2>
            <p className="text-[13px] text-[#b3b3b3] lg:hidden">{faqCopy.help.shortText}</p>
            <p className="hidden text-[15px] text-[#b3b3b3] lg:block">{faqCopy.help.text}</p>
          </div>
          <a
            href={faqWhatsAppLink}
            target="_blank"
            rel="noreferrer"
            className="flex shrink-0 justify-center rounded-[10px] bg-white py-3 text-[14px] leading-[1.5] font-semibold text-[#111] transition-colors hover:bg-[#f5f5f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white lg:px-6 lg:py-[14px]"
          >
            {faqCopy.help.action}
          </a>
        </section>
      </div>
    </>
  )
}

export default Faqs

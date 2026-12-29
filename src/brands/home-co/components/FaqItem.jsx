import { Link } from 'react-router'

const linkClass = 'rounded-sm font-medium text-brand underline underline-offset-2 hover:text-[#5a2410] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

// An answer from data/faqs.js: plain strings mixed with page and WhatsApp links.
export function FaqAnswer({ parts }) {
  return parts.map((part, index) => {
    if (typeof part === 'string') return part
    // The parts of an answer never reorder, so the index is a stable key.
    const key = `${index}-${part.text}`
    return part.to ? (
      <Link key={key} to={part.to} className={linkClass}>
        {part.text}
      </Link>
    ) : (
      <a key={key} href={part.href} target="_blank" rel="noreferrer" className={linkClass}>
        {part.text}
      </a>
    )
  })
}

// One accordion row. Its id is the question's id, so `/faqs#delivery-time` links straight to it.
function FaqItem({ item, open, onToggle, eyebrow }) {
  const panelId = `${item.id}-answer`
  return (
    <div id={item.id} className="scroll-mt-6 border-b border-line py-5">
      {eyebrow && <p className="mb-1.5 text-[12px] leading-[1.5] font-medium text-[#6b6b6b]">{eyebrow}</p>}
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
          className="flex w-full items-center gap-4 rounded-sm text-left text-[#111] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
        >
          <span className={`min-w-0 flex-1 text-[17px] leading-[normal] ${open ? 'font-semibold' : 'font-medium'}`}>{item.question}</span>
          <span aria-hidden className="shrink-0 text-[22px] leading-[normal]">
            {open ? '−' : '+'}
          </span>
        </button>
      </h3>
      {open && (
        <div id={panelId} role="region" aria-label={item.question} className="mt-2.5 text-[15px] leading-[1.55] text-[#4a4a4a]">
          {item.shortAnswer ? (
            <>
              <p className="lg:hidden">
                <FaqAnswer parts={item.shortAnswer} />
              </p>
              <p className="hidden lg:block">
                <FaqAnswer parts={item.answer} />
              </p>
            </>
          ) : (
            <p>
              <FaqAnswer parts={item.answer} />
            </p>
          )}
        </div>
      )}
    </div>
  )
}

export default FaqItem

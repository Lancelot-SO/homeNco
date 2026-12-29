import { useId, useState } from 'react'
import { Link } from 'react-router'
import arrowRight from '../assets/icons/account-arrow-right-ink-12.svg'
import minus from '../assets/icons/contact-minus-22.svg'
import plus from '../assets/icons/contact-plus-22.svg'
import { contactFaqs } from '../data/contact'
import Icon from '../../../shared/components/Icon'

// A short FAQ accordion (one answer open at a time) that leads on to the full FAQ page.
function ContactFaqs() {
  const id = useId()
  const [open, setOpen] = useState(0)
  const { title, all, items } = contactFaqs
  return (
    <section className="flex flex-col lg:gap-6 lg:pt-[63px]">
      <div className="flex items-end justify-between gap-4">
        <h2 className="text-[20px] leading-[1.5] font-semibold text-[#111] lg:text-[32px] lg:leading-[1.12] lg:tracking-[-0.015em] lg:text-[#1f1d1a]">{title}</h2>
        <Link to={all.to} className="flex items-center gap-1.5 pb-1 text-[14px] leading-[1.4] font-medium text-[#1f1d1a] hover:underline lg:pb-0">
          {all.label}
          <Icon src={arrowRight} />
        </Link>
      </div>
      <ul className="flex flex-col lg:gap-2.5">
        {items.map((item, index) => {
          const expanded = open === index
          return (
            <li key={item.question} className="border-b border-line py-[14px] lg:border-t lg:border-b-0 lg:border-[#d2d0cc] lg:py-[22px] lg:last:border-b">
              <h3>
                <button
                  type="button"
                  aria-expanded={expanded}
                  aria-controls={`${id}-${index}`}
                  onClick={() => setOpen(expanded ? -1 : index)}
                  className="flex w-full items-center justify-between gap-4 text-left"
                >
                  <span
                    className={`text-[15px] leading-[normal] font-medium text-[#111] lg:text-[20px] lg:leading-none lg:tracking-[-0.01em] ${expanded ? 'lg:font-bold lg:text-[#1f1d1a]' : 'lg:text-[#5b5853]'}`}
                  >
                    {item.mobileQuestion ? (
                      <>
                        <span className="lg:hidden">{item.mobileQuestion}</span>
                        <span className="hidden lg:inline">{item.question}</span>
                      </>
                    ) : (
                      item.question
                    )}
                  </span>
                  <span aria-hidden className="text-[14px] leading-[normal] font-semibold text-[#111] lg:hidden">
                    {expanded ? '−' : '+'}
                  </span>
                  <Icon src={expanded ? minus : plus} className="hidden lg:block" />
                </button>
              </h3>
              <div id={`${id}-${index}`} hidden={!expanded} className="pt-0.5 pr-6 text-[13px] leading-[normal] text-[#6b6b6b] lg:max-w-[760px] lg:pt-2.5 lg:pr-0 lg:text-[14px] lg:leading-[1.5] lg:text-[#5b5853]">
                {item.mobileAnswer ? (
                  <>
                    <p className="lg:hidden">{item.mobileAnswer}</p>
                    <p className="hidden lg:block">{item.answer}</p>
                  </>
                ) : (
                  <p>{item.answer}</p>
                )}
                {item.link && (
                  <Link to={item.link.to} className="mt-1 inline-block font-medium text-[#1f1d1a] underline underline-offset-2">
                    {item.link.label}
                  </Link>
                )}
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default ContactFaqs

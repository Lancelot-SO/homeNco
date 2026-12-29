import ButtonLink from './Button'
import { aboutClosing } from '../data/about'

// Closing call to action: a bordered card on mobile, a photo band with the card on top on desktop.
function AboutClosing() {
  const { image, lines, cta } = aboutClosing
  return (
    <section className="relative rounded-xl border border-line bg-white p-5 lg:mt-[126px] lg:h-[420px] lg:overflow-hidden lg:rounded-[14px] lg:border-0 lg:bg-[#f5f5f5] lg:p-0">
      <img src={image} alt="" loading="lazy" className="absolute inset-0 hidden size-full object-cover mix-blend-multiply lg:block" />
      <div className="relative flex flex-col gap-[14px] lg:absolute lg:top-[120px] lg:left-12 lg:items-start lg:gap-3 lg:rounded-[14px] lg:border lg:border-[#e7e5e1] lg:bg-white lg:px-[22px] lg:py-5">
        <h2 className="text-[24px] leading-[1.15] font-semibold tracking-[-0.015em] text-[#111] lg:text-[30px] lg:leading-none lg:font-bold lg:tracking-[-0.02em] lg:whitespace-nowrap lg:text-[#1f1d1a]">
          {lines.map((line) => (
            <span key={line} className="lg:block">
              {line}{' '}
            </span>
          ))}
        </h2>
        <ButtonLink to={cta.to} className="w-full px-5 py-4 text-[15px] leading-[normal] lg:w-auto lg:py-[11px] lg:text-[14px] lg:leading-none">
          <span className="lg:hidden">{cta.mobileLabel}</span>
          <span className="hidden lg:inline">{cta.label}</span>
        </ButtonLink>
      </div>
    </section>
  )
}

export default AboutClosing

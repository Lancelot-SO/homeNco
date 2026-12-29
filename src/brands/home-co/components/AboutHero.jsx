import ButtonLink from './Button'
import { aboutHero } from '../data/about'

// Mobile: a plain photo. Desktop: the wide photo with the title card and the stat on top.
function AboutHero() {
  const { image, mobileImage, eyebrow, title, cta, stat } = aboutHero
  return (
    <>
      <div className="h-[240px] overflow-hidden rounded-[14px] bg-line lg:hidden">
        <img src={mobileImage} alt="A family sharing a meal at home" className="size-full object-cover" />
      </div>

      <section className="relative hidden h-[620px] overflow-hidden rounded-[14px] lg:block">
        <img src={image} alt="A family sharing a meal at home" className="absolute inset-0 size-full object-cover" />
        <div aria-hidden className="absolute inset-0 bg-linear-to-b from-[#1a0a05]/0 from-40% to-[#1a0a05]/75" />
        <div className="absolute top-7 left-7 flex flex-col items-start gap-3 rounded-[14px] border border-[#e7e5e1] bg-white px-5 py-[18px]">
          <p className="text-[12px] leading-[1.4] text-[#5b5853]">{eyebrow}</p>
          <h1 className="text-[26px] leading-[1.05] font-bold tracking-[-0.02em] whitespace-nowrap text-[#1f1d1a]">
            {title[0]}
            <br />
            {title[1]}
          </h1>
          <ButtonLink to={cta.to} className="px-5 py-[11px] text-[14px] leading-none">
            {cta.label}
          </ButtonLink>
        </div>
        <div className="absolute top-7 right-[30px] flex flex-col gap-1 rounded-[14px] bg-[#111]/45 px-[18px] py-[14px] whitespace-nowrap">
          <p className="text-[30px] leading-none font-bold tracking-[-0.02em] text-white">{stat.value}</p>
          <p className="text-[12px] leading-[1.4] text-white/85">{stat.label}</p>
        </div>
      </section>
    </>
  )
}

export default AboutHero

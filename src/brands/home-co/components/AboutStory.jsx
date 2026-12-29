import { aboutHero, aboutStory } from '../data/about'

// The mobile frame carries the page title here and a shorter wording of the story.
function AboutStory() {
  const { label, lead, leadRest, body, mobile } = aboutStory
  return (
    <>
      <section className="flex flex-col gap-2.5 lg:hidden">
        <h1 className="text-[30px] leading-[1.15] font-semibold tracking-[-0.015em] text-[#111]">{aboutHero.title.join(' ')}</h1>
        {mobile.map((paragraph) => (
          <p key={paragraph} className="text-[15px] leading-[1.5] text-[#4a4a4a]">
            {paragraph}
          </p>
        ))}
      </section>

      <section className="hidden items-start justify-between gap-10 pt-[88px] pl-4 lg:flex">
        <h2 className="shrink-0 text-[16px] leading-none font-normal text-[#1f1d1a] italic">{label}</h2>
        <div className="flex w-[620px] flex-col gap-[18px] text-[#5b5853]">
          <p className="text-[22px] leading-[1.4] tracking-[-0.01em]">
            <span className="font-semibold text-[#1f1d1a]">{lead}</span> {leadRest}
          </p>
          <p className="text-[14px] leading-[1.5]">{body}</p>
        </div>
      </section>
    </>
  )
}

export default AboutStory

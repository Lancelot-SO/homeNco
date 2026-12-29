import PolicyText from './PolicyText'
import { policyHelp, whatsappLink } from '../data/policies'

// "Still need help?" card: in the side column on desktop, under the content with a chat button on mobile.
function PolicyHelpCard({ id, className = '' }) {
  return (
    <section aria-labelledby={id} className={`flex-col gap-2 rounded-[12px] border border-line bg-white p-4 lg:p-5 ${className}`}>
      <h2 id={id} className="text-[17px] leading-[1.55] font-semibold text-[#111] lg:text-[15px] lg:leading-[normal] lg:text-[#1f1d1a]">
        {policyHelp.title}
      </h2>
      <p className="text-[14px] leading-[1.55] text-[#4a4a4a] lg:text-[13px] lg:leading-[1.5] lg:text-[#5b5853]">
        <PolicyText text={policyHelp.text} linkClassName="transition-colors hover:text-brand hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand" />
      </p>
      <a
        href={whatsappLink}
        target="_blank"
        rel="noreferrer"
        className="flex items-center justify-center rounded-[10px] bg-brand px-5 py-4 text-[15px] leading-[normal] font-semibold text-white transition-colors hover:bg-[#5a2410] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:hidden"
      >
        {policyHelp.action}
      </a>
    </section>
  )
}

export default PolicyHelpCard

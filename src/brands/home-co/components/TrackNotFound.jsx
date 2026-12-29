import { notFoundCopy, supportLink } from '../data/tracking'

const button =
  'items-center justify-center rounded-[10px] px-5 py-4 text-[15px] leading-[normal] font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:px-[22px] lg:py-[13px] lg:text-[14px] lg:leading-[1.5]'

// Shown after looking up an order that doesn't exist (or with a phone number that doesn't match).
function TrackNotFound({ onRetry }) {
  return (
    <section role="alert" aria-labelledby="track-not-found-title" className="flex flex-col gap-2.5 rounded-[14px] bg-[#fcf0ed] p-[18px] lg:gap-3 lg:p-8">
      <h2 id="track-not-found-title" className="text-[20px] leading-[1.5] font-semibold text-[#111] lg:text-[28px] lg:leading-[1.1] lg:tracking-[-0.02em]">
        {notFoundCopy.title}
      </h2>
      <p className="text-[14px] leading-[1.5] text-[#4a4a4a] lg:hidden">{notFoundCopy.textMobile}</p>
      <p className="hidden max-w-[720px] text-[15px] leading-[1.5] text-[#4a4a4a] lg:block">{notFoundCopy.text}</p>
      <div className="flex gap-2.5">
        {/* Mobile has the form right above, so the design only offers the chat there. */}
        <button type="button" onClick={onRetry} className={`${button} hidden bg-brand text-white hover:bg-[#5a2410] lg:flex`}>
          {notFoundCopy.retry}
        </button>
        <a
          href={supportLink()}
          target="_blank"
          rel="noreferrer"
          className={`${button} flex flex-1 border border-line bg-white text-[#111] hover:border-[#111] lg:flex-none`}
        >
          {notFoundCopy.chat}
        </a>
      </div>
    </section>
  )
}

export default TrackNotFound

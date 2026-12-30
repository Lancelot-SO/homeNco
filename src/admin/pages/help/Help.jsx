import { useState } from 'react'
import { Link } from 'react-router'
import chatIcon from '../../assets/help/chat-white-16.svg'
import phoneIcon from '../../assets/help/phone-16.svg'
import searchIcon from '../../assets/help/search-muted-16.svg'
import Button from '../../components/Button'
import SupportModal from '../../components/help/SupportModal'
import Modal from '../../components/Modal'
import PageHeader from '../../components/PageHeader'
import { card, focusRing, textLink } from '../../components/styles'
import { guideCount, helpTopics, searchGuides, supportHours } from '../../data/help'

function Guide({ guide, open = false }) {
  return (
    <details open={open} className="group border-b border-line last:border-b-0">
      <summary className={`flex cursor-pointer list-none items-center gap-3 rounded-[4px] py-3 text-[14px] font-medium text-[#111] [&::-webkit-details-marker]:hidden ${focusRing}`}>
        <span className="min-w-0 flex-1">{guide.title}</span>
        <span aria-hidden="true" className="text-[16px] text-[#6b6b6b] group-open:hidden">
          +
        </span>
        <span aria-hidden="true" className="hidden text-[16px] text-[#6b6b6b] group-open:inline">
          −
        </span>
      </summary>
      <p className="pb-3 text-[13px] leading-[1.5] text-[#4a4a4a]">{guide.body}</p>
    </details>
  )
}

function Help() {
  const [query, setQuery] = useState('')
  const [topicId, setTopicId] = useState(null)
  const [channel, setChannel] = useState(null)
  const [notice, setNotice] = useState('')

  const searched = query.trim() !== ''
  const results = searchGuides(query)
  const topic = helpTopics.find((entry) => entry.id === topicId)
  const contact = (next) => {
    setNotice('')
    setChannel(next)
  }

  return (
    <>
      <PageHeader
        title="Help & support"
        actions={
          <Button icon={chatIcon} aria-haspopup="dialog" onClick={() => contact('whatsapp')}>
            Contact support
          </Button>
        }
      >
        Guides for running the store, and how to reach your developer.
      </PageHeader>
      <label className="flex items-center gap-2 rounded-[12px] border border-line bg-white px-[14px] py-[11px] focus-within:border-brand">
        <img src={searchIcon} alt="" className="shrink-0" />
        <span className="sr-only">Search help</span>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search help, e.g. “refund a MoMo payment”"
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent text-[14px] text-[#111] outline-none placeholder:text-[#6b6b6b] [&::-webkit-search-cancel-button]:hidden"
        />
      </label>
      {searched ? (
        <section aria-live="polite" aria-label="Search results" className={`${card} flex flex-col px-5 py-2`}>
          {results.length === 0 && <p className="py-3 text-[14px] text-[#4a4a4a]">No guides match “{query.trim()}”. Try other words, or contact support below.</p>}
          {results.map((guide) => (
            <div key={`${guide.topic.id}-${guide.title}`} className="border-b border-line last:border-b-0">
              <p className="pt-3 text-[12px] text-[#6b6b6b]">{guide.topic.title}</p>
              <Guide guide={guide} />
            </div>
          ))}
        </section>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:max-w-[1118px] xl:grid-cols-3">
          {helpTopics.map((entry) => (
            <li key={entry.id} className={`${card} relative flex flex-col items-start gap-2.5 p-5 transition-colors hover:bg-[#fbfaf9]`}>
              <span className="flex rounded-[10px] bg-[#f5f5f5] p-2">
                <img src={entry.icon} alt="" />
              </span>
              <h2 className="text-[15px] font-semibold text-[#111]">
                <button type="button" aria-haspopup="dialog" onClick={() => setTopicId(entry.id)} className={`rounded-[4px] text-left after:absolute after:inset-0 after:rounded-[18px] ${focusRing}`}>
                  {entry.title}
                </button>
              </h2>
              <p className="text-[13px] text-[#6b6b6b]">
                {entry.summary} · {guideCount(entry)}
              </p>
            </li>
          ))}
        </ul>
      )}
      <section aria-labelledby="help-stuck-title" className={`${card} flex flex-col gap-4 p-6`}>
        <div className="flex flex-col gap-1">
          <h2 id="help-stuck-title" className="text-[16px] font-semibold text-[#111]">
            Still stuck?
          </h2>
          <p className="text-[13px] text-[#4a4a4a]">{supportHours}</p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Button icon={chatIcon} aria-haspopup="dialog" onClick={() => contact('whatsapp')}>
            WhatsApp support
          </Button>
          <Button variant="secondary" aria-haspopup="dialog" onClick={() => contact('email')}>
            Email support
          </Button>
          <Button variant="secondary" icon={phoneIcon} aria-haspopup="dialog" onClick={() => contact('call')}>
            Book a 15-min call
          </Button>
        </div>
        <p role="status" className={notice ? 'text-[13px] font-medium text-[#027a48]' : 'sr-only'}>
          {notice}
        </p>
      </section>
      {topic && (
        <Modal title={topic.title} subtitle={`${topic.summary} · ${guideCount(topic)}`} onClose={() => setTopicId(null)} width="max-w-[540px]">
          <div className="flex flex-col">
            {topic.guides.map((guide, index) => (
              <Guide key={guide.title} guide={guide} open={index === 0} />
            ))}
          </div>
          <Link to={topic.to} className={`${textLink} self-start text-[13px]`}>
            Go to {topic.title} →
          </Link>
        </Modal>
      )}
      {channel && (
        <SupportModal
          channel={channel}
          onClose={() => setChannel(null)}
          onDone={(message) => {
            setChannel(null)
            setNotice(message)
          }}
        />
      )}
    </>
  )
}

export default Help

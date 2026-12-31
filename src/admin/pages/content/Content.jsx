import { useId, useState } from 'react'
import { useSearchParams } from 'react-router'
import checkIcon from '../../assets/content/check-white-16.svg'
import eyeIcon from '../../assets/content/eye-16.svg'
import plusIcon from '../../assets/content/plus-16.svg'
import Button from '../../components/Button'
import Modal from '../../components/Modal'
import PageHeader from '../../components/PageHeader'
import StatusPill from '../../components/StatusPill'
import Tabs from '../../components/Tabs'
import Toggle from '../../components/Toggle'
import BannerRow, { bannerRowClass } from '../../components/content/BannerRow'
import SortableList from '../../components/content/SortableList'
import { card, focusRing } from '../../components/styles'
import { extraSections, slug } from '../../data/content'
import { publishContent, updateContent, useContent } from '../../data/contentStore'
import { useAdmin } from '../../session/admin'

const panel = `${card} flex flex-col gap-4 px-6 py-[22px]`
const input = 'w-full rounded-[12px] border border-[#d2d0cc] bg-white px-[14px] py-3 text-[14px] text-[#1f1d1a] outline-none placeholder:text-[#7a7772] focus:border-brand'
const chip = 'rounded-[10px] border border-[#d2d0cc] px-3 py-1.5 text-[13px] font-medium text-[#1f1d1a]'

const setSection = (id, patch) => updateContent(({ sections }) => ({ sections: sections.map((section) => (section.id === id ? { ...section, ...patch } : section)) }))

// "shown below Shop by category": the nearest section above that customers can see.
const placeNote = (sections, id) => {
  const index = sections.findIndex((section) => section.id === id)
  if (!sections[index].on) return 'hidden from the homepage'
  const above = sections.slice(0, index).findLast((section) => section.on)
  return above ? `shown below ${above.name}` : 'shown at the top of the homepage'
}

function PanelHead({ title, note, children }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <h2 className="text-[14px] font-semibold text-[#1f1d1a]">{title}</h2>
        <p className="text-[12px] text-[#7a7772]">{note}</p>
      </div>
      {children}
    </div>
  )
}

function SectionList({ sections, selected, onSelect, onAdd }) {
  return (
    <section aria-label="Homepage sections" className={`${card} flex w-full flex-col items-start gap-2 px-6 py-[22px] lg:w-[400px] lg:shrink-0`}>
      <PanelHead title="Homepage sections" note="Drag to reorder. Switch off to hide a section." />
      <SortableList
        label="Homepage sections, top to bottom"
        items={sections}
        onReorder={(next) => updateContent({ sections: next })}
        nameOf={(section) => section.name}
        className="flex w-full flex-col gap-2"
        rowClassName={(section) => `flex items-center gap-3 border px-3 py-2.5 ${section.id === selected ? 'rounded-[10px] border-brand bg-[#fff9e6]' : 'rounded-[12px] border-transparent'}`}
      >
        {(section) => (
          <>
            <button
              type="button"
              aria-pressed={section.id === selected}
              onClick={() => onSelect(section.id)}
              className={`min-w-0 flex-1 rounded-[4px] text-left text-[14px] ${focusRing} ${section.id === selected ? 'font-semibold' : 'font-medium'} ${section.on ? 'text-[#1f1d1a]' : 'text-[#7a7772]'}`}
            >
              {section.name}
            </button>
            {!section.on && <StatusPill tone="neutral">Hidden</StatusPill>}
            <Toggle checked={section.on} onChange={(on) => setSection(section.id, { on })} aria-label={`Show ${section.name} on the homepage`} />
          </>
        )}
      </SortableList>
      {extraSections.length > 0 && (
        <Button variant="outline" icon={plusIcon} onClick={onAdd}>
          Add a section
        </Button>
      )}
    </section>
  )
}

function OffersEditor({ sections, banners }) {
  const offers = banners.filter((banner) => banner.place === 'offers')
  const reorder = (next) => updateContent({ banners: [...banners.filter((banner) => banner.place !== 'offers'), ...next] })
  return (
    <section aria-label="Offers and collections" className={panel}>
      <PanelHead title="Offers and collections" note={`${offers.length} banner${offers.length === 1 ? '' : 's'} · ${placeNote(sections, 'offers')}`}>
        <Button variant="outline" icon={plusIcon} to="/admin/content/banners/new">
          Add banner
        </Button>
      </PanelHead>
      <SortableList label="Banners, in the order they show" items={offers} onReorder={reorder} nameOf={(banner) => banner.name} className="flex flex-col gap-4" rowClassName={bannerRowClass}>
        {(banner) => <BannerRow banner={banner} />}
      </SortableList>
    </section>
  )
}

function HeroEditor({ sections, banners }) {
  const hero = banners.find((banner) => banner.place === 'hero')
  return (
    <section aria-label="Hero" className={panel}>
      <PanelHead title="Hero" note={`The first banner customers see · ${placeNote(sections, 'hero')}`} />
      <div className={bannerRowClass}>
        <BannerRow banner={hero} />
      </div>
    </section>
  )
}

function HeadingEditor({ sections, section }) {
  const id = useId()
  return (
    <section aria-label={section.name} className={panel}>
      <PanelHead title={section.name} note={placeNote(sections, section.id).replace(/^./, (letter) => letter.toUpperCase())}>
        <Toggle checked={section.on} onChange={(on) => setSection(section.id, { on })} aria-label={`Show ${section.name} on the homepage`} />
      </PanelHead>
      {section.heading === undefined ? (
        <p className="text-[13px] text-[#7a7772]">This section has no heading to edit. Drag it to move it, or switch it off to hide it.</p>
      ) : (
        <div className="flex flex-col gap-2">
          <label htmlFor={id} className="text-[13px] font-medium text-[#1f1d1a]">
            Heading
          </label>
          <input id={id} value={section.heading} onChange={(event) => setSection(section.id, { heading: event.target.value })} className={input} />
        </div>
      )}
    </section>
  )
}

function AnnouncementEditor({ sections, announcements }) {
  const id = useId()
  const [adding, setAdding] = useState(false)
  const [draft, setDraft] = useState('')
  const bar = sections.find((section) => section.id === 'announcement')
  const [main, ...others] = announcements
  const rotating = others.filter((message) => message.on)

  const add = (event) => {
    event.preventDefault()
    const text = draft.trim()
    if (!text) return
    updateContent({ announcements: [...announcements, { id: `${slug(text)}-${announcements.length}`, text, on: true }] })
    setDraft('')
    setAdding(false)
  }

  return (
    <section aria-label="Announcement bar" className={panel}>
      <PanelHead title="Announcement bar" note="The line at the very top of every page">
        {bar && <Toggle checked={bar.on} onChange={(on) => setSection('announcement', { on })} aria-label="Show the announcement bar" />}
      </PanelHead>
      <div className="flex flex-col gap-2">
        <label htmlFor={id} className="text-[13px] font-medium text-[#1f1d1a]">
          Message
        </label>
        <input id={id} value={main.text} onChange={(event) => updateContent({ announcements: [{ ...main, text: event.target.value }, ...others] })} className={input} />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[13px] font-medium text-[#5b5853]">Also rotate:</span>
        {rotating.map((message) => (
          <span key={message.id} className={chip}>
            {message.text}
          </span>
        ))}
        {adding ? (
          <form onSubmit={add} className="flex min-w-0 flex-1 basis-[280px] items-center gap-2">
            <input autoFocus aria-label="New message" value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Another message for the bar" className={`${input} py-1.5 text-[13px]`} />
            <Button type="submit" size="sm" disabled={!draft.trim()}>
              Add
            </Button>
            <Button variant="outline" size="sm" onClick={() => setAdding(false)}>
              Cancel
            </Button>
          </form>
        ) : (
          <button type="button" onClick={() => setAdding(true)} className={`${chip} hover:bg-[#f6f5f3] ${focusRing}`}>
            + Add message
          </button>
        )}
      </div>
    </section>
  )
}

function AddSection({ sections, onClose, onAdded }) {
  const available = extraSections.filter((extra) => !sections.some((section) => section.id === extra.id))
  const add = (section) => {
    updateContent({ sections: [...sections, section] })
    onAdded(section.id)
  }
  return (
    <Modal title="Add a section" subtitle="It joins the bottom of the homepage; drag it to where it belongs." onClose={onClose}>
      {available.length ? (
        <ul className="flex flex-col gap-2">
          {available.map((section) => (
            <li key={section.id} className="flex items-center gap-3 rounded-[12px] border border-line px-[14px] py-2.5">
              <span className="min-w-0 flex-1 text-[14px] font-medium text-[#111]">{section.name}</span>
              <Button variant="outline" size="xs" onClick={() => add(section)} aria-label={`Add ${section.name}`}>
                Add
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-[14px] text-[#4a4a4a]">Every section is already on the homepage.</p>
      )}
    </Modal>
  )
}

function Content() {
  const { store } = useAdmin()
  const { sections, banners, announcements, pages, unpublished } = useContent()
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') === 'banners' ? 'banners' : 'homepage'
  const [selectedId, setSelectedId] = useState('offers')
  const [adding, setAdding] = useState(false)
  const [notice, setNotice] = useState('')
  const selected = sections.find((section) => section.id === selectedId) ?? sections[0]
  const editor = selected.editor ?? 'heading'

  const publish = async () => {
    if (!unpublished) return setNotice('Nothing new to publish.')
    setNotice('')
    const { error } = await publishContent()
    if (!error) setNotice('Changes published.')
  }

  const tabs = [
    { id: 'homepage', label: 'Homepage' },
    { id: 'banners', label: 'Banners', count: banners.filter((banner) => banner.place === 'offers').length },
    { id: 'announcement', label: 'Announcement bar', to: '/admin/content/navigation' },
    { id: 'pages', label: 'Pages', count: pages.length, to: '/admin/content/pages' },
    { id: 'navigation', label: 'Navigation', to: '/admin/content/navigation#main-menu' },
  ]

  return (
    <>
      <PageHeader
        title="Content"
        actions={
          <>
            <Button variant="secondary" to="/admin/content/seo">
              Seo
            </Button>
            <Button variant="secondary" to="/admin/content/media">
              Media
            </Button>
            <Button variant="outline" icon={eyeIcon} href={store.storefront} target="_blank" rel="noreferrer">
              Preview store
            </Button>
            <Button icon={checkIcon} onClick={publish}>
              Publish changes
            </Button>
          </>
        }
      >
        Update banners, homepage sections and pages without a developer.
      </PageHeader>
      <Tabs label="Content" active={tab} onChange={(id) => setParams(id === 'homepage' ? {} : { tab: id }, { replace: true })} tabs={tabs} />
      <p role="status" className={notice ? '-my-2 text-[13px] font-medium text-[#027a48]' : 'sr-only'}>
        {notice}
      </p>
      {tab === 'banners' ? (
        <div className="flex flex-col gap-4">
          <HeroEditor sections={sections} banners={banners} />
          <OffersEditor sections={sections} banners={banners} />
        </div>
      ) : (
        <div className="flex flex-col items-start gap-5 lg:flex-row">
          <SectionList sections={sections} selected={selected.id} onSelect={setSelectedId} onAdd={() => setAdding(true)} />
          <div className="flex w-full min-w-0 flex-1 flex-col gap-4">
            {editor === 'offers' && <OffersEditor sections={sections} banners={banners} />}
            {editor === 'hero' && <HeroEditor sections={sections} banners={banners} />}
            {editor === 'heading' && <HeadingEditor sections={sections} section={selected} />}
            <AnnouncementEditor sections={sections} announcements={announcements} />
          </div>
        </div>
      )}
      {adding && (
        <AddSection
          sections={sections}
          onClose={() => setAdding(false)}
          onAdded={(id) => {
            setSelectedId(id)
            setAdding(false)
          }}
        />
      )}
    </>
  )
}

export default Content

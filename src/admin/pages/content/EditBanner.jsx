import { useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import radioOff from '../../assets/content/radio-off-16.svg'
import radioOn from '../../assets/content/radio-on-16.svg'
import eyeIcon from '../../assets/icons/eye-16.svg'
import Button from '../../components/Button'
import Field from '../../components/Field'
import PageHeader from '../../components/PageHeader'
import SelectField from '../../components/SelectField'
import { buttonSizes, buttonVariants, card, focusRing, textLink } from '../../components/styles'
import { contentToday, linkTargets, newBanner, scheduleSummary, shortDate, slug } from '../../data/content'
import { publishContent, rememberFile, updateContent, useContent } from '../../data/contentStore'
import { useAdmin } from '../../session/admin'

const panel = `${card} flex flex-col gap-4 p-6`
const panelTitle = 'text-[16px] font-semibold text-[#111]'
const previewButton = `${buttonSizes.md} pointer-events-none`

function BannerPreview({ banner, form, picture }) {
  const [view, setView] = useState('desktop')
  const mobile = view === 'mobile'
  return (
    <section aria-labelledby="admin-banner-preview" className={panel}>
      <div className="flex items-center justify-between gap-3">
        <h2 id="admin-banner-preview" className={panelTitle}>
          Preview
        </h2>
        <div role="group" aria-label="Preview size" className="flex items-center gap-1 text-[13px] text-[#6b6b6b]">
          {['desktop', 'mobile'].map((option, index) => (
            <span key={option} className="flex items-center gap-1">
              {index > 0 && <span aria-hidden="true">·</span>}
              <button type="button" aria-pressed={view === option} onClick={() => setView(option)} className={`rounded-[4px] capitalize ${focusRing} ${view === option ? 'font-semibold text-[#111]' : 'font-medium hover:text-[#111]'}`}>
                {option}
              </button>
            </span>
          ))}
        </div>
      </div>
      {/* A picture of the banner, not part of the form: its buttons do nothing here. */}
      <div aria-hidden="true" className={`flex gap-5 rounded-[14px] bg-[#f5f5f5] p-7 ${mobile ? 'mx-auto w-full max-w-[360px] flex-col-reverse items-stretch' : 'flex-col-reverse items-stretch sm:flex-row sm:items-center'}`}>
        <div className="flex min-w-0 flex-1 flex-col items-start gap-2.5">
          <p className={`font-semibold break-words text-[#111] ${mobile ? 'text-[22px]' : 'text-[26px]'}`}>{form.title || 'Your headline'}</p>
          {form.text && <p className="text-[13px] text-[#4a4a4a]">{form.text}</p>}
          <div className="flex flex-wrap gap-2">
            {form.button && <span className={`${buttonVariants.primary} ${previewButton}`}>{form.button}</span>}
            {banner.secondary && <span className={`${buttonVariants.secondary} ${previewButton}`}>{banner.secondary}</span>}
          </div>
        </div>
        <span className={`flex h-[200px] shrink-0 overflow-hidden rounded-[12px] bg-[#ececea] ${mobile ? 'w-full' : 'w-full sm:w-[240px]'}`}>{picture}</span>
      </div>
    </section>
  )
}

function ScheduleOption({ value, selected, onSelect, title, note, children }) {
  return (
    <div className={`flex flex-col gap-3 rounded-[12px] border px-[14px] py-3 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand ${selected ? 'border-brand' : 'border-line'}`}>
      <label className="flex cursor-pointer items-center gap-2.5">
        <input type="radio" name="banner-schedule" value={value} checked={selected} onChange={() => onSelect(value)} className="sr-only" />
        <img src={selected ? radioOn : radioOff} alt="" className="shrink-0" />
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="text-[13px] font-semibold text-[#111]">{title}</span>
          <span className="text-[12px] text-[#6b6b6b]">{note}</span>
        </span>
      </label>
      {selected && children}
    </div>
  )
}

function BannerEditor({ banner, isNew }) {
  const { user, store } = useAdmin()
  const { banners } = useContent()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ title: banner.title, text: banner.text, button: banner.button, link: banner.link, mode: banner.schedule.mode, start: banner.schedule.start, end: banner.schedule.end })
  // A replaced picture is uploaded when the banner is published.
  const [image, setImage] = useState(banner.image)
  const [cropped, setCropped] = useState(true)
  const [errors, setErrors] = useState({})
  const [notice, setNotice] = useState(location.state?.published ? 'Banner published.' : '')
  const fileInput = useRef(null)

  const set = (field) => (eventOrValue) => {
    setForm((current) => ({ ...current, [field]: eventOrValue?.target ? eventOrValue.target.value : eventOrValue }))
    setNotice('')
    if (errors[field]) setErrors((current) => ({ ...current, [field]: '' }))
  }

  const publish = async (event) => {
    event.preventDefault()
    const scheduled = form.mode === 'schedule'
    const next = {
      title: form.title.trim() ? '' : 'Enter a headline',
      button: form.button.trim() ? '' : 'Enter the button’s text',
      start: scheduled && !form.start ? 'Choose a start date' : '',
      end: scheduled && !form.end ? 'Choose an end date' : scheduled && form.start && form.end < form.start ? 'End on or after the start date' : '',
    }
    setErrors(next)
    if (Object.values(next).some(Boolean)) return
    const title = form.title.trim()
    const saved = {
      ...banner,
      title,
      name: banner.place === 'hero' ? banner.name : title,
      text: form.text.trim(),
      button: form.button.trim(),
      link: form.link,
      image,
      schedule: { mode: form.mode, start: form.start, end: form.end },
      history: [{ date: shortDate(contentToday), note: `Published · ${user.name.split(' ')[0]}` }, ...banner.history],
    }
    if (isNew) {
      const base = slug(title) || 'banner'
      // Two banners may share a headline; their addresses may not.
      saved.id = banners.some((entry) => entry.id === base) || base === 'new' ? `${base}-${banners.length + 1}` : base
      updateContent({ banners: [...banners, saved] })
      if ((await publishContent()).error) return
      navigate(`/admin/content/banners/${saved.id}`, { replace: true, state: { published: true } })
      return
    }
    updateContent({ banners: banners.map((entry) => (entry.id === banner.id ? saved : entry)) })
    if (!(await publishContent()).error) setNotice('Banner published.')
  }

  const lastPublished = banner.history.find((entry) => entry.note.startsWith('Published'))
  const picture = image && <img src={image} alt="" className={`size-full ${cropped ? 'object-cover' : 'object-contain'}`} />

  return (
    <form onSubmit={publish} noValidate className="flex flex-col gap-6">
      <PageHeader
        title={isNew ? 'New banner' : `Edit banner · ${banner.name}`}
        actions={
          <>
            <Button variant="secondary" icon={eyeIcon} href={store.storefront} target="_blank" rel="noreferrer">
              Preview
            </Button>
            <Button type="submit">Publish</Button>
          </>
        }
      >
        {store.name} · shown to everyone · {lastPublished ? `last published ${lastPublished.date}` : 'not published yet'}
      </PageHeader>
      {notice && (
        <p role="status" className="-mt-3 text-[13px] font-medium text-[#027a48]">
          {notice}{' '}
          <Link to="/admin/content" className={textLink}>
            Back to Content
          </Link>
        </p>
      )}
      <div className="flex flex-col items-start gap-6 lg:flex-row">
        <div className="flex w-full min-w-0 flex-1 flex-col gap-5">
          <BannerPreview banner={banner} form={form} picture={picture} />
          <section aria-labelledby="admin-banner-text" className={panel}>
            <h2 id="admin-banner-text" className={panelTitle}>
              Text &amp; button
            </h2>
            <Field label="Headline" value={form.title} onChange={set('title')} error={errors.title} inputClassName="rounded-[12px]" />
            <Field label="Supporting text" value={form.text} onChange={set('text')} inputClassName="rounded-[12px]" />
            <div className="flex flex-col gap-4 sm:flex-row">
              <Field label="Button" className="flex-1" value={form.button} onChange={set('button')} error={errors.button} />
              <SelectField label="Links to" className="flex-1" value={form.link} onChange={set('link')} options={linkTargets.map((target) => target.value)} />
            </div>
          </section>
        </div>
        <div className="flex w-full flex-col gap-5 lg:w-[340px] lg:shrink-0">
          <section aria-labelledby="admin-banner-image" className={panel}>
            <h2 id="admin-banner-image" className={panelTitle}>
              Image
            </h2>
            <span className="flex h-40 overflow-hidden rounded-[12px] bg-[#ececea]">{picture}</span>
            <input
              ref={fileInput}
              type="file"
              accept="image/*"
              className="sr-only"
              tabIndex={-1}
              aria-hidden="true"
              onChange={(event) => {
                const file = event.target.files?.[0]
                if (!file) return
                if (image?.startsWith('blob:')) URL.revokeObjectURL(image)
                const preview = URL.createObjectURL(file)
                rememberFile(preview, file)
                setImage(preview)
                setNotice('')
              }}
            />
            <div className="flex gap-2 *:min-w-0 *:flex-1">
              <Button variant="secondary" onClick={() => fileInput.current?.click()}>
                Replace
              </Button>
              {/* Cropped fills the frame; uncropped shows the whole picture. */}
              <Button variant="secondary" aria-pressed={cropped} disabled={!image} onClick={() => setCropped((value) => !value)}>
                Crop
              </Button>
            </div>
          </section>
          <section role="radiogroup" aria-labelledby="admin-banner-schedule" className={panel}>
            <h2 id="admin-banner-schedule" className={panelTitle}>
              Schedule
            </h2>
            <ScheduleOption value="now" selected={form.mode === 'now'} onSelect={set('mode')} title="Show now" note={banner.place === 'hero' ? 'Replaces the current hero' : 'Stays on until you take it down'} />
            <ScheduleOption value="schedule" selected={form.mode === 'schedule'} onSelect={set('mode')} title="Schedule" note={form.mode === 'schedule' && form.start && form.end ? scheduleSummary(form) : 'Choose the dates it runs'}>
              <div className="flex gap-2">
                <Field label="From" type="date" className="flex-1" inputClassName="px-2.5 text-[13px]" value={form.start} onChange={set('start')} error={errors.start} />
                <Field label="Until" type="date" className="flex-1" inputClassName="px-2.5 text-[13px]" min={form.start} value={form.end} onChange={set('end')} error={errors.end} />
              </div>
            </ScheduleOption>
          </section>
          <section aria-labelledby="admin-banner-history" className={panel}>
            <h2 id="admin-banner-history" className={panelTitle}>
              History
            </h2>
            {banner.history.length ? (
              <ul className="flex flex-col gap-4">
                {banner.history.map((entry, index) => (
                  // Entries have no id and never reorder; the newest is always first.
                  <li key={banner.history.length - index} className="flex items-start justify-between gap-4 py-0.5 text-[13px]">
                    <span className="text-[#4a4a4a]">{entry.date}</span>
                    <span className="text-right font-medium text-[#111]">{entry.note}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[13px] text-[#4a4a4a]">Nothing yet. Publishing adds the first entry.</p>
            )}
          </section>
        </div>
      </div>
    </form>
  )
}

function EditBanner() {
  const { id } = useParams()
  const { banners } = useContent()
  const isNew = id === 'new'
  const banner = isNew ? newBanner() : banners.find((entry) => entry.id === id)
  if (!banner)
    return (
      <PageHeader title="Banner not found" actions={<Button to="/admin/content">Back to Content</Button>}>
        This banner may have been removed.
      </PageHeader>
    )
  // Keyed so moving between banners starts the form afresh.
  return <BannerEditor key={id} banner={banner} isNew={isNew} />
}

export default EditBanner

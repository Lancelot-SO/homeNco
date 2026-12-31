import { useMemo, useRef, useState } from 'react'
import uploadIcon from '../../assets/content/share-white-16.svg'
import Button from '../../components/Button'
import Chip from '../../components/Chip'
import Modal, { ModalActions } from '../../components/Modal'
import PageHeader from '../../components/PageHeader'
import SearchInput from '../../components/SearchInput'
import { focusRing } from '../../components/styles'
import { mediaFilters } from '../../data/content'
import { deleteMedia, uploadMedia, useContent } from '../../data/contentStore'
import { useCatalogue } from '../../data/productsStore'
import { useAdmin } from '../../session/admin'

const weightOf = (bytes) => (bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`)
const nameOf = (url) => decodeURIComponent(url.split('/').pop().split('?')[0])

// The store's pictures: what staff uploaded here (and which banner uses each), then the catalogue's product photos.
// Product photos are looked after on their product, so only uploads can be deleted from this screen.
function Media() {
  const { storeId } = useAdmin()
  const { media, banners } = useContent()
  const { products } = useCatalogue()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [selectedId, setSelectedId] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const fileInput = useRef(null)

  const files = useMemo(() => {
    const uploads = media.map((entry) => {
      const banner = banners.find((item) => item.imagePath === entry.path)
      return { id: entry.id, name: entry.name, detail: weightOf(entry.bytes), use: banner ? 'banners' : 'unused', where: banner ? `the “${banner.name}” banner` : undefined, preview: entry.url, upload: entry }
    })
    const photos = products
      .filter((product) => product.storeId === storeId)
      .flatMap((product) => product.photos.map((url) => ({ id: url, name: nameOf(url), detail: 'Product photo', use: 'products', where: product.name, preview: url })))
    return [...uploads, ...photos]
  }, [media, banners, products, storeId])
  const unused = files.filter((entry) => entry.use === 'unused').length
  const stored = media.reduce((sum, entry) => sum + entry.bytes, 0)

  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const shown = files.filter((entry) => (filter === 'all' || entry.use === filter) && words.every((word) => `${entry.name} ${entry.where ?? ''}`.toLowerCase().includes(word)))
  const selected = files.find((entry) => entry.id === selectedId)

  const upload = async (event) => {
    const chosen = [...event.target.files].filter((entry) => entry.type.startsWith('image/'))
    event.target.value = ''
    if (!chosen.length) return
    setBusy(true)
    setNotice('')
    const { added } = await uploadMedia(chosen)
    setBusy(false)
    if (added) setNotice(`${added} file${added === 1 ? '' : 's'} uploaded.`)
  }

  const remove = async () => {
    setDeleting(false)
    setNotice('')
    const { error } = await deleteMedia(selected.upload)
    if (error) return
    setNotice(`${selected.name} deleted.`)
    setSelectedId(null)
  }

  return (
    <>
      <PageHeader
        title="Media library"
        actions={
          <>
            <input ref={fileInput} type="file" accept="image/*" multiple className="sr-only" tabIndex={-1} aria-hidden="true" onChange={upload} />
            <Button icon={uploadIcon} disabled={busy} onClick={() => fileInput.current?.click()}>
              {busy ? 'Uploading…' : 'Upload'}
            </Button>
          </>
        }
      >
        Photos used on products and banners. {files.length.toLocaleString('en-GB')} file{files.length === 1 ? '' : 's'}{stored ? ` · ${weightOf(stored)} uploaded here` : ''}.
      </PageHeader>
      <div className="flex flex-wrap items-center gap-3">
        <SearchInput value={query} onChange={setQuery} label="Search files" placeholder="Search files" className="h-[42px] w-[340px] !border-line" />
        <div role="group" aria-label="Show files used in" className="flex flex-wrap gap-1.5">
          {mediaFilters.map((option) => (
            <Chip key={option.id} selected={filter === option.id} onClick={() => setFilter(option.id)}>
              {option.id === 'unused' ? `${option.label} (${unused})` : option.label}
            </Chip>
          ))}
        </div>
        {selected && (
          <div className="flex min-w-0 flex-1 basis-[260px] items-center justify-end gap-3">
            <p className="min-w-0 truncate text-[13px] text-[#4a4a4a]">
              <span className="font-semibold text-[#111]">{selected.name}</span> · {selected.where ? `used in ${selected.where}` : 'not used anywhere'}
            </p>
            {selected.upload && (
              <Button variant="secondary" size="sm" onClick={() => setDeleting(true)}>
                Delete
              </Button>
            )}
          </div>
        )}
      </div>
      <p role="status" className={notice ? '-my-2 text-[13px] font-medium text-[#027a48]' : 'sr-only'}>
        {notice}
      </p>
      {shown.length ? (
        <ul aria-label="Files" className="flex flex-wrap gap-4">
          {shown.map((file) => (
            <li key={file.id}>
              <button
                type="button"
                aria-pressed={file.id === selectedId}
                onClick={() => setSelectedId(file.id === selectedId ? null : file.id)}
                className={`flex w-[170px] flex-col items-start gap-2 rounded-[14px] border bg-white p-2 text-left ${focusRing} ${file.id === selectedId ? 'border-brand' : 'border-line hover:border-[#d2d0cc]'}`}
              >
                <span className="flex h-[130px] w-full overflow-hidden rounded-[10px] bg-[#ececea]">{file.preview && <img src={file.preview} alt="" className="size-full object-cover" />}</span>
                <span className="max-w-full truncate text-[12px] font-medium text-[#111]">{file.name}</span>
                <span className="max-w-full truncate text-[11px] text-[#6b6b6b]">{file.detail}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="py-10 text-center text-[14px] text-[#5b5853]">{files.length ? 'No files match.' : 'No pictures yet. Upload one, or add photos to a product.'}</p>
      )}
      {deleting && selected && (
        <Modal title={`Delete ${selected.name}?`} subtitle={selected.where ? `It is used in ${selected.where}, which will be left without this picture. This cannot be undone.` : 'It is not used anywhere. This cannot be undone.'} onClose={() => setDeleting(false)}>
          <ModalActions>
            <Button variant="secondary" onClick={() => setDeleting(false)}>
              Keep file
            </Button>
            <Button variant="danger" onClick={remove}>
              Delete file
            </Button>
          </ModalActions>
        </Modal>
      )}
    </>
  )
}

export default Media

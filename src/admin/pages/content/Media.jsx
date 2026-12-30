import { useRef, useState } from 'react'
import uploadIcon from '../../assets/content/share-white-16.svg'
import Button from '../../components/Button'
import Chip from '../../components/Chip'
import Modal, { ModalActions } from '../../components/Modal'
import PageHeader from '../../components/PageHeader'
import SearchInput from '../../components/SearchInput'
import { focusRing } from '../../components/styles'
import { mediaFiles, mediaFilters, mediaLibrary } from '../../data/content'

const weightOf = (bytes) => (bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`)

// Reads a chosen picture into a library entry. The picture stays in this tab: uploads start with the backend.
const readFile = (file, index) =>
  new Promise((resolve) => {
    const preview = URL.createObjectURL(file)
    const entry = (size) => resolve({ id: `upload-${Date.now()}-${index}`, name: file.name, size, weight: weightOf(file.size), use: 'unused', preview })
    const image = new Image()
    image.onload = () => entry(`${image.naturalWidth}×${image.naturalHeight}`)
    image.onerror = () => entry('Unknown size')
    image.src = preview
  })

function Media() {
  const [files, setFiles] = useState(mediaFiles)
  // Whole-library totals; the grid below only lists the newest files.
  const [totals, setTotals] = useState({ files: mediaLibrary.files, unused: mediaLibrary.unused })
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [selectedId, setSelectedId] = useState('hero-dec')
  const [deleting, setDeleting] = useState(false)
  const [notice, setNotice] = useState('')
  const fileInput = useRef(null)

  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const shown = files.filter((file) => (filter === 'all' || file.use === filter) && words.every((word) => file.name.toLowerCase().includes(word)))
  const selected = files.find((file) => file.id === selectedId)

  const upload = async (event) => {
    const chosen = [...event.target.files].filter((file) => file.type.startsWith('image/'))
    event.target.value = ''
    if (!chosen.length) return
    const added = await Promise.all(chosen.map(readFile))
    setFiles((current) => [...added, ...current])
    setTotals((current) => ({ files: current.files + added.length, unused: current.unused + added.length }))
    setSelectedId(added[0].id)
    setNotice(`${added.length} file${added.length === 1 ? '' : 's'} uploaded.`)
  }

  const remove = () => {
    if (selected.preview) URL.revokeObjectURL(selected.preview)
    setFiles((current) => current.filter((file) => file.id !== selected.id))
    setTotals((current) => ({ files: current.files - 1, unused: current.unused - (selected.use === 'unused' ? 1 : 0) }))
    setNotice(`${selected.name} deleted.`)
    setSelectedId(null)
    setDeleting(false)
  }

  return (
    <>
      <PageHeader
        title="Media library"
        actions={
          <>
            <input ref={fileInput} type="file" accept="image/*" multiple className="sr-only" tabIndex={-1} aria-hidden="true" onChange={upload} />
            <Button icon={uploadIcon} onClick={() => fileInput.current?.click()}>
              Upload
            </Button>
          </>
        }
      >
        Photos used on products, banners and pages. {totals.files.toLocaleString('en-GB')} files · {mediaLibrary.used} of {mediaLibrary.space}.
      </PageHeader>
      <div className="flex flex-wrap items-center gap-3">
        <SearchInput value={query} onChange={setQuery} label="Search files" placeholder="Search files" className="h-[42px] w-[340px] !border-line" />
        <div role="group" aria-label="Show files used in" className="flex flex-wrap gap-1.5">
          {mediaFilters.map((option) => (
            <Chip key={option.id} selected={filter === option.id} onClick={() => setFilter(option.id)}>
              {option.id === 'unused' ? `${option.label} (${totals.unused})` : option.label}
            </Chip>
          ))}
        </div>
        {selected && (
          <div className="flex min-w-0 flex-1 basis-[260px] items-center justify-end gap-3">
            <p className="min-w-0 truncate text-[13px] text-[#4a4a4a]">
              <span className="font-semibold text-[#111]">{selected.name}</span> · {selected.where ? `used in ${selected.where}` : 'not used anywhere'}
            </p>
            <Button variant="secondary" size="sm" onClick={() => setDeleting(true)}>
              Delete
            </Button>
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
                <span className="max-w-full truncate text-[11px] text-[#6b6b6b]">
                  {file.size} · {file.weight}
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="py-10 text-center text-[14px] text-[#5b5853]">No files match. The library lists its newest files here.</p>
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

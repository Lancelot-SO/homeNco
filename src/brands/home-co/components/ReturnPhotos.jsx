import { useId, useRef } from 'react'

const tile = 'size-[72px] shrink-0 rounded-[14px] lg:size-20'

// Photo picker for a return. `photos` is [{ id, name, url }] where url is a local object URL for the preview;
// the files are sent with the return request.
function ReturnPhotos({ label, photos, max, onAdd, onRemove }) {
  const id = useId()
  const input = useRef(null)

  const choose = (event) => {
    onAdd([...event.target.files].filter((file) => file.type.startsWith('image/')))
    event.target.value = ''
  }

  return (
    <div className="flex w-full flex-col gap-2">
      <p id={`${id}-label`} className="text-[13px] leading-[1.5] font-medium text-[#6b6b6b]">
        {label} <span className="font-normal">(optional)</span>
      </p>
      <ul aria-labelledby={`${id}-label`} className="flex flex-wrap gap-2.5">
        {photos.map((photo) => (
          <li key={photo.id} className={`relative overflow-hidden bg-[#f5f5f5] ${tile}`}>
            <img src={photo.url} alt={photo.name} title={photo.name} className="size-full object-cover" />
            <button
              type="button"
              aria-label={`Remove ${photo.name}`}
              onClick={() => onRemove(photo.id)}
              className="absolute top-1 right-1 flex size-5 items-center justify-center rounded-full bg-[#111]/80 text-[14px] leading-none text-white hover:bg-[#111] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand"
            >
              ×
            </button>
          </li>
        ))}
        {photos.length < max && (
          <li>
            <input ref={input} id={`${id}-file`} type="file" accept="image/*" multiple onChange={choose} className="sr-only" />
            <button
              type="button"
              aria-label="Add a photo"
              onClick={() => input.current?.click()}
              className={`flex flex-col items-center justify-center border-[1.5px] border-dashed border-[#ccc] leading-[1.5] text-[#6b6b6b] transition-colors hover:border-[#111] hover:text-[#111] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:gap-0.5 ${tile}`}
            >
              <span className="text-[12px] font-medium lg:hidden">+ Photo</span>
              <span aria-hidden className="hidden text-[22px] lg:block">
                +
              </span>
              <span className="hidden text-[11px] font-medium lg:block">Add</span>
            </button>
          </li>
        )}
      </ul>
      {photos.length > 0 && <p className="text-[12px] leading-[1.5] text-[#6b6b6b]">{photos.map((photo) => photo.name).join(', ')}</p>}
    </div>
  )
}

export default ReturnPhotos

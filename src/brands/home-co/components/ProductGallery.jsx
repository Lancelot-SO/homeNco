import { useState } from 'react'
import playIcon from '../assets/icons/product-play-12.svg'
import Icon from '../../../shared/components/Icon'
import Photo from '../../../shared/components/Photo'

// One large image plus the next three as tiles (a bento grid on desktop, a thumbnail row on mobile).
// Choosing a tile makes it the large image. `dimmed` fades the photos for out-of-stock products.
function ProductGallery({ images, label, name, dimmed = false }) {
  const [active, setActive] = useState(0)
  const count = images.length
  const tiles = [1, 2, 3].map((offset) => (active + offset) % count)

  return (
    <div className="flex flex-col gap-2 lg:grid lg:grid-cols-[650fr_954fr] lg:gap-3">
      <div className="relative h-[420px] overflow-hidden rounded-[14px] lg:h-[520px] 2xl:h-[620px]">
        <Photo photo={images[active]} background="bg-[#f5f5f5]" className={`size-full ${dimmed ? 'opacity-80' : ''}`} />
        <p className="absolute top-3 right-3 rounded-[10px] bg-white px-3 py-1.5 text-[12px] leading-[1.4] text-[#1f1d1a] lg:hidden" aria-live="polite">
          <span className="sr-only">Image </span>
          {active + 1} / {count}
        </p>
        <p className="absolute top-4 right-4 hidden rounded-[10px] bg-white px-[14px] py-[7px] text-[14px] leading-[1.4] font-medium text-[#1f1d1a] lg:block">{label}</p>
      </div>

      <ul className="flex gap-2 lg:grid lg:grid-cols-2 lg:grid-rows-2 lg:gap-3">
        {tiles.map((index, position) => (
          <li key={position} className={`relative h-24 min-w-0 flex-1 overflow-hidden rounded-[14px] lg:h-auto ${position === 2 ? 'lg:col-span-2' : ''}`}>
            <Photo photo={images[index]} background="bg-[#f5f5f5]" className={`size-full ${dimmed ? 'opacity-80 lg:opacity-60' : ''}`} />
            {images[index].video && (
              <span className="absolute bottom-4 left-4 hidden items-center gap-1.5 rounded-[10px] bg-[#11111173] py-[7px] pr-[14px] pl-3 text-[12px] leading-[1.4] text-white lg:flex">
                <Icon src={playIcon} />
                Watch it in action
              </span>
            )}
            <button
              type="button"
              aria-label={`Show image ${index + 1} of ${count} of ${name}`}
              onClick={() => setActive(index)}
              className="absolute inset-0 rounded-[14px] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand"
            />
          </li>
        ))}
      </ul>
    </div>
  )
}

export default ProductGallery

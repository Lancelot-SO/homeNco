import { aboutGallery } from '../data/about'
import Photo from '../../../shared/components/Photo'

const tile = { cover: true, blend: true }

// Desktop only: three lifestyle photos with a short line above the middle one.
function AboutGallery() {
  const { text, left, centre, right } = aboutGallery
  return (
    <section className="hidden grid-cols-[420fr_744fr_420fr] items-start gap-4 pt-[88px] lg:grid">
      <Photo photo={{ src: left, ...tile }} background="bg-[#f5f5f5]" className="aspect-3/4 rounded-[14px]" />
      <div className="flex flex-col gap-4">
        <p className="w-[420px] max-w-full text-[14px] leading-[1.5] text-[#5b5853] xl:min-h-[84px]">{text}</p>
        <div className="aspect-[744/400] overflow-hidden rounded-[14px] bg-[#f5f5f5]">
          <img src={centre} alt="" loading="lazy" className="size-full object-cover" />
        </div>
      </div>
      <Photo photo={{ src: right, ...tile }} background="bg-[#f5f5f5]" className="aspect-3/4 rounded-[14px]" />
    </section>
  )
}

export default AboutGallery

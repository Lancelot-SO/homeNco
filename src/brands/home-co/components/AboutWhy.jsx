import { Link } from 'react-router'
import arrowRight from '../assets/icons/account-arrow-right-ink-12.svg'
import { aboutWhy } from '../data/about'
import Icon from '../../../shared/components/Icon'
import Photo from '../../../shared/components/Photo'

// "Why shop with us?": an icon list in a box on mobile, four photo cards on desktop.
function AboutWhy() {
  const { title, link, items } = aboutWhy
  return (
    <section className="flex flex-col gap-4 rounded-[14px] border border-line p-5 lg:gap-7 lg:rounded-none lg:border-0 lg:p-0 lg:pt-24">
      <div className="flex items-end justify-between">
        <h2 className="text-[20px] leading-[1.5] font-semibold text-[#111] lg:text-[32px] lg:leading-[1.12] lg:tracking-[-0.015em] lg:text-[#1f1d1a]">{title}</h2>
        <Link to={link.to} className="hidden items-center gap-1.5 text-[14px] leading-[1.4] font-medium text-[#1f1d1a] hover:underline lg:flex">
          {link.label}
          <Icon src={arrowRight} />
        </Link>
      </div>
      <ul className="flex flex-col gap-4 lg:grid lg:grid-cols-2 xl:grid-cols-4">
        {items.map((item) => (
          <li
            key={item.title}
            className="flex items-center gap-[14px] lg:flex-col lg:items-stretch lg:rounded-[14px] lg:border lg:border-line lg:bg-white lg:px-[14px] lg:pt-4 lg:pb-[18px]"
          >
            <span className="flex size-11 shrink-0 items-center justify-center rounded-[10px] bg-[#f1f0ed] lg:hidden">
              <Icon src={item.icon} />
            </span>
            <Photo photo={{ src: item.image, cover: true, blend: true }} background="bg-[#f5f5f5]" className="hidden h-[200px] rounded-[14px] lg:block" />
            <div className="flex min-w-0 flex-1 flex-col gap-0.5 lg:flex-none lg:gap-1.5 lg:px-1">
              <h3 className="text-[15px] leading-[normal] font-semibold text-[#111] lg:text-[18px] lg:leading-[1.1] lg:tracking-[-0.01em] lg:text-[#1f1d1a]">{item.title}</h3>
              <p className="text-[13px] leading-[normal] text-[#6b6b6b] lg:hidden">{item.mobileText}</p>
              <p className="hidden text-[13px] leading-[1.45] text-[#5b5853] lg:block">{item.text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default AboutWhy

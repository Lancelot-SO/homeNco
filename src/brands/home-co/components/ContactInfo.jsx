import arrowUpRight from '../assets/icons/contact-arrow-up-right-12.svg'
import mapPin from '../assets/icons/contact-map-pin-18.svg'
import { contactHours, contactLocation, contactSocials } from '../data/contact'
import Icon from '../../../shared/components/Icon'

const card = 'lg:flex lg:flex-1 lg:flex-col lg:gap-2.5 lg:rounded-xl lg:border lg:border-line lg:bg-white lg:px-6 lg:py-[22px]'
const title = 'text-[17px] leading-[1.5] font-semibold text-[#111] lg:text-[20px] lg:leading-none lg:tracking-[-0.01em] lg:text-[#1f1d1a]'

// Opening hours, where we deliver (desktop only, as drawn) and the social links.
function ContactInfo() {
  return (
    <div className="flex flex-col gap-5 lg:flex-row lg:gap-3 lg:pt-[77px]">
      <section className={`rounded-[14px] border border-line p-4 ${card}`}>
        <h2 className={title}>{contactHours.title}</h2>
        <dl className="lg:flex lg:flex-col lg:gap-2.5">
          {contactHours.rows.map((row) => (
            <div key={row.days} className="flex items-center justify-between gap-3 border-b border-line py-[14px] lg:items-start lg:border-0 lg:py-0">
              <dt className="text-[15px] leading-[normal] font-medium text-[#111] lg:text-[13px] lg:leading-[1.45] lg:font-normal lg:text-[#5b5853]">{row.days}</dt>
              <dd className={`text-[14px] leading-[normal] font-semibold whitespace-nowrap text-[#111] lg:leading-[1.4] lg:font-medium ${row.open ? 'lg:text-[#e3a400]' : 'lg:text-[#5b5853]'}`}>
                {row.hours}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className={`hidden ${card}`}>
        <h2 className={`flex items-center gap-2 ${title}`}>
          <Icon src={mapPin} />
          {contactLocation.title}
        </h2>
        <p className="max-w-[380px] text-[13px] leading-[1.45] text-[#5b5853]">{contactLocation.text}</p>
      </section>

      <section className={`flex flex-col gap-2.5 ${card}`}>
        <h2 className={title}>
          {contactSocials.title}
          <span className="lg:hidden"> · {contactSocials.handle}</span>
        </h2>
        <ul className="flex flex-wrap gap-2 lg:gap-1.5">
          {contactSocials.links.map((link) => (
            <li key={link.label}>
              <a
                href={link.href}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 rounded-[10px] bg-[#f5f5f5] px-[14px] py-2 text-[13px] leading-[1.5] font-medium text-[#111] transition-colors hover:bg-line lg:bg-white lg:px-3 lg:py-[7px] lg:text-[12px] lg:leading-[1.4] lg:font-normal lg:text-[#1f1d1a] lg:hover:bg-[#f5f5f5]"
              >
                {link.label}
                <Icon src={arrowUpRight} className="hidden lg:block" />
              </a>
            </li>
          ))}
        </ul>
        <p className="hidden text-[14px] leading-[1.4] font-medium text-[#1f1d1a] lg:block">{contactSocials.handle}</p>
      </section>
    </div>
  )
}

export default ContactInfo

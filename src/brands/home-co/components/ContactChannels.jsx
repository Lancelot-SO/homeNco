import arrowUpRight from '../assets/icons/contact-arrow-up-right-14.svg'
import { contactChannels, contactCopy } from '../data/contact'
import Icon from '../../../shared/components/Icon'

const linkProps = (channel) => ({ href: channel.href, ...(channel.external ? { target: '_blank', rel: 'noreferrer' } : {}) })

// WhatsApp, phone and email. Mobile: a list of rows. Desktop: a card over the photo beside the form.
function ContactChannels() {
  return (
    <>
      <ul className="rounded-xl border border-line bg-white px-4 py-1 lg:hidden">
        {contactChannels.map((channel) => (
          <li key={channel.id} className="border-b border-line">
            <a {...linkProps(channel)} className="flex items-center justify-between gap-3 py-[14px] leading-[normal]">
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="text-[15px] font-medium text-[#111]">{channel.label}</span>
                <span className="text-[13px] break-words text-[#6b6b6b]">{channel.mobileNote ? `${channel.value} · ${channel.mobileNote}` : channel.value}</span>
              </span>
              <span aria-hidden className="text-[14px] font-semibold text-[#111]">
                →
              </span>
            </a>
          </li>
        ))}
      </ul>

      <div className="relative hidden min-h-[640px] w-[380px] shrink-0 self-stretch overflow-hidden rounded-[14px] bg-tile lg:block xl:w-[520px]">
        <img src={contactCopy.photo} alt="A HOME & CO. team member packing an order" className="absolute inset-0 size-full object-cover" />
        <p className="absolute top-5 left-5 rounded-[10px] border border-[#e7e5e1] bg-white py-2.5 pr-4 pl-3 text-[14px] leading-[1.4] font-medium text-[#1f1d1a]">{contactCopy.online}</p>
        <ul className="absolute inset-x-[13px] bottom-[19px] flex flex-col gap-4 rounded-[14px] border border-[#e7e5e1] bg-white p-[14px]">
          {contactChannels.map((channel) => (
            <li key={channel.id}>
              <a {...linkProps(channel)} className="group flex items-center gap-3">
                <span className={`flex size-[38px] shrink-0 items-center justify-center rounded-[10px] ${channel.tile}`}>
                  <Icon src={channel.icon} />
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-px">
                  <span className="text-[12px] leading-[1.4] text-[#5b5853]">{channel.label}</span>
                  <span className="truncate text-[15px] leading-[1.35] font-semibold text-[#1f1d1a] group-hover:underline">{channel.value}</span>
                </span>
                <Icon src={arrowUpRight} />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}

export default ContactChannels

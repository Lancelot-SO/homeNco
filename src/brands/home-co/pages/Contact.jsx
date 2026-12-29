import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import ContactChannels from '../components/ContactChannels'
import ContactFaqs from '../components/ContactFaqs'
import ContactForm from '../components/ContactForm'
import ContactInfo from '../components/ContactInfo'
import ContactSent from '../components/ContactSent'
import MobilePageBar from '../components/MobilePageBar'
import { useAccount } from '../account/account'
import { contactCopy, sentPreview } from '../data/contact'

// 6.2 Contact us. After the form is sent its card shows 6.3 "Message sent"; `?sent=1` previews that state.
function Contact() {
  const { user } = useAccount()
  const [params, setParams] = useSearchParams()
  const [sent, setSent] = useState(null)

  const preview = params.get('sent') === '1'
  const result = sent ?? (preview ? { ...sentPreview, name: user?.name ?? sentPreview.name } : null)

  // The form is unmounted while the sent state shows, so it comes back empty (and prefilled again).
  const sendAnother = () => {
    setSent(null)
    if (preview) setParams({}, { replace: true })
  }

  return (
    <>
      <MobilePageBar title={contactCopy.barTitle} />
      <div className="flex flex-col gap-5 px-4 pt-2 pb-10 lg:gap-0 lg:px-14 lg:pt-10 lg:pb-[187px]">
        <header className="flex flex-col gap-2">
          <nav aria-label="Breadcrumb" className="hidden text-[12px] leading-[1.4] whitespace-pre text-[#7a7772] lg:block">
            <Link to="/" className="hover:text-[#1f1d1a]">
              Home
            </Link>
            {'  /  '}
            <span aria-current="page">Contact</span>
          </nav>
          <h1 className="text-[30px] leading-[1.15] font-semibold tracking-[-0.015em] text-[#111] lg:text-[48px] lg:leading-[1.12] lg:text-[#1f1d1a]">
            {contactCopy.title[0]} <br className="hidden lg:block" />
            {contactCopy.title[1]}
          </h1>
          <p className="text-[15px] leading-[1.5] text-[#4a4a4a] lg:hidden">{contactCopy.intro}</p>
        </header>

        <div className="flex flex-col gap-5 lg:flex-row lg:gap-3 lg:pt-8">
          <ContactChannels />
          <div className="flex min-w-0 flex-col rounded-xl border border-line bg-white p-4 lg:min-h-[640px] lg:flex-1 lg:px-7 lg:pt-[26px] lg:pb-7">
            {result ? <ContactSent result={result} fresh={Boolean(sent)} onAgain={sendAnother} /> : <ContactForm onSent={setSent} />}
          </div>
        </div>

        <ContactInfo />
        <ContactFaqs />
      </div>
    </>
  )
}

export default Contact

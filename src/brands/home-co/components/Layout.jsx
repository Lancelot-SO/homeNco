import { useEffect, useState, useSyncExternalStore } from 'react'
import { Outlet, useSearchParams } from 'react-router'
import AddedToBasket from './AddedToBasket'
import AnnouncementBar from './AnnouncementBar'
import ChatWidget from './ChatWidget'
import CookieConsent from './CookieConsent'
import Footer from './Footer'
import Header from './Header'
import RegionCurrencyDialog from './RegionCurrencyDialog'
import WelcomeOffer from './WelcomeOffer'
import { deliverySettings, deliverySettingsVersion, subscribeDeliverySettings } from '../data/deliverySettings'
import { rememberReferral } from '../account/referrals'
import { findRegion, readStored, storageKeys, writeStored } from '../data/overlays'
import StoreBar from '../../../shared/components/StoreBar'

const welcomeDelay = 1500

// `?show=cookies|region|welcome` forces an overlay open (for reviewing them after they've been dismissed).
const modalFor = (show) => (show === 'region' || show === 'welcome' ? show : null)

function Layout() {
  // Staff can switch the chat button off (Settings → WhatsApp).
  useSyncExternalStore(subscribeDeliverySettings, deliverySettingsVersion)
  const { chatButton } = deliverySettings()
  const [searchParams] = useSearchParams()
  const show = searchParams.get('show')
  // A friend's referral link, /?ref=CODE: the code is kept for their basket.
  const referral = searchParams.get('ref')
  useEffect(() => {
    if (referral) rememberReferral(referral)
  }, [referral])

  const [consent, setConsent] = useState(() => readStored(storageKeys.cookies))
  const [region, setRegion] = useState(() => findRegion(readStored(storageKeys.region)))
  const [welcomeSeen, setWelcomeSeen] = useState(() => readStored(storageKeys.welcome) !== null)

  // Only one of these is ever open: the cookie prompt, or one modal ('cookie-choices' | 'region' | 'welcome').
  const [cookiesOpen, setCookiesOpen] = useState(() => show === 'cookies' || (consent === null && modalFor(show) === null))
  const [modal, setModal] = useState(() => modalFor(show))

  // Re-apply the query parameter when it changes without a page load.
  const [appliedShow, setAppliedShow] = useState(show)
  if (show !== appliedShow) {
    setAppliedShow(show)
    if (show === 'cookies') {
      setCookiesOpen(true)
      setModal(null)
    } else if (modalFor(show)) {
      setModal(modalFor(show))
    }
  }

  // New visitors get the welcome offer once, shortly after the cookie prompt is out of the way.
  useEffect(() => {
    if (welcomeSeen || cookiesOpen || modal) return undefined
    const timer = window.setTimeout(() => setModal('welcome'), welcomeDelay)
    return () => window.clearTimeout(timer)
  }, [welcomeSeen, cookiesOpen, modal])

  const decideCookies = ({ analytics }) => {
    const next = { essential: true, analytics, decidedAt: new Date().toISOString() }
    writeStored(storageKeys.cookies, next)
    setConsent(next)
    setCookiesOpen(false)
    setModal(null)
  }

  const saveRegion = (code) => {
    writeStored(storageKeys.region, code)
    setRegion(findRegion(code))
    setModal(null)
  }

  const markWelcome = (status) => {
    writeStored(storageKeys.welcome, status)
    setWelcomeSeen(true)
  }

  const closeWelcome = () => {
    if (!welcomeSeen) markWelcome('dismissed')
    setModal(null)
  }

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <AnnouncementBar />
      {/* The store bar sits below the header on mobile and above it on desktop. */}
      <div className="flex flex-col-reverse lg:flex-col">
        <StoreBar current="home-co" />
        <Header />
      </div>
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer region={region} onOpenRegion={() => setModal('region')} />

      {cookiesOpen && (modal === null || modal === 'cookie-choices') && (
        <CookieConsent
          consent={consent}
          managing={modal === 'cookie-choices'}
          onManage={() => setModal('cookie-choices')}
          onCloseManage={() => setModal(null)}
          onDecide={decideCookies}
          onDismiss={() => setCookiesOpen(false)}
        />
      )}
      {modal === 'region' && <RegionCurrencyDialog region={region} onSave={saveRegion} onClose={() => setModal(null)} />}
      {modal === 'welcome' && <WelcomeOffer onClose={closeWelcome} onClaim={() => markWelcome('claimed')} />}
      <AddedToBasket />
      {chatButton && <ChatWidget />}
    </div>
  )
}

export default Layout

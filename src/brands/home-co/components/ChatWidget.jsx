import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react'
import { Link, useLocation, useMatch, useSearchParams } from 'react-router'
import { useAccount } from '../account/account'
import closeIcon from '../assets/icons/chat-close-white-17.svg'
import launcherCloseIcon from '../assets/icons/chat-launcher-close-white-19.svg'
import backIcon from '../assets/icons/chat-m-arrow-left-white-19.svg'
import launcherIcon from '../assets/icons/classic-chat-white-22.svg'
import { firstName } from '../data/account'
import { chatCopy, chatStorageKey, chatTime, chatWhatsAppLink, quickReplies, replyDelay, replyTo, seededConversation, seededProductSlug } from '../data/chat'
import { formatPrice } from '../data/home'
import { getProduct } from '../data/products'
import { useCart } from '../../../shared/context/cart'
import Icon from '../../../shared/components/Icon'

const desktopQuery = '(min-width: 1024px)'
const focusable = 'a[href], button:not([disabled]), input:not([disabled])'
const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#128c54]'

const subscribeDesktop = (onChange) => {
  const media = window.matchMedia(desktopQuery)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}
const isDesktopNow = () => window.matchMedia(desktopQuery).matches

// The history lives for the browser session only.
const readStored = () => {
  try {
    const stored = JSON.parse(window.sessionStorage.getItem(chatStorageKey))
    return Array.isArray(stored) && stored.length > 0 ? stored : null
  } catch {
    return null
  }
}

const seedMessages = (name) =>
  seededConversation[isDesktopNow() ? 'desktop' : 'mobile'].map((message, index) => ({
    ...message,
    id: `seed-${index}`,
    seed: true,
    text: message.text.replace('{name}', name || 'there'),
  }))

function Bubble({ message, whatsAppLink, onNavigate }) {
  const mine = message.from === 'user'
  const { link } = message
  const linkClass = `mt-1.5 inline-flex rounded-[10px] bg-[#128c54] px-3 py-[7px] text-[12px] leading-[1.5] font-semibold text-white transition-colors hover:bg-[#0f7646] ${focusRing}`
  return (
    <li className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`flex max-w-[274px] flex-col items-start gap-0.5 rounded-[14px] px-3 py-[9px] leading-[1.5] lg:max-w-[280px] lg:px-[14px] lg:py-2.5 ${mine ? 'bg-[#dbf7e0]' : 'bg-white lg:border lg:border-line'}`}
      >
        <p className="text-[14px] break-words text-[#111]">
          <span className="sr-only">{mine ? 'You: ' : 'Support: '}</span>
          {message.text}
        </p>
        {link &&
          (link.whatsapp ? (
            <a href={whatsAppLink} target="_blank" rel="noreferrer" className={linkClass}>
              {link.label}
            </a>
          ) : (
            <Link to={link.to} onClick={onNavigate} className={linkClass}>
              {link.label}
            </Link>
          ))}
        <p className="text-[11px] whitespace-nowrap text-[#6b6b6b]">
          {message.time}
          {mine && <span aria-hidden className="hidden lg:inline"> ✓✓</span>}
        </p>
      </div>
    </li>
  )
}

// Support chat: a floating launcher on every store page that opens a panel on desktop and a
// full-screen chat on mobile. Scripted locally (see data/chat.js); `?chat=1` opens it.
function ChatWidget() {
  const [searchParams] = useSearchParams()
  const wanted = searchParams.get('chat') === '1'
  const { pathname } = useLocation()
  const productMatch = useMatch('/products/:slug')
  const { user } = useAccount()
  const { count } = useCart()
  const isDesktop = useSyncExternalStore(subscribeDesktop, isDesktopNow)
  const panelId = useId()
  const titleId = useId()

  const [open, setOpen] = useState(wanted)
  const [appliedWanted, setAppliedWanted] = useState(wanted)
  if (wanted !== appliedWanted) {
    setAppliedWanted(wanted)
    if (wanted) setOpen(true)
  }

  const [messages, setMessages] = useState(() => readStored() ?? seedMessages(firstName(user)))
  const [draft, setDraft] = useState('')
  const [pending, setPending] = useState(0)

  const launcherRef = useRef(null)
  const panelRef = useRef(null)
  const inputRef = useRef(null)
  const listRef = useRef(null)
  const timers = useRef([])
  const nextId = useRef(0)

  // The product the visitor is looking at; the design's wok stands in for it in the seeded mobile chat.
  const pageProduct = productMatch ? getProduct(productMatch.params.slug) : undefined
  const product = pageProduct ?? (isDesktop ? undefined : getProduct(seededProductSlug))
  const whatsAppLink = chatWhatsAppLink(pageProduct)
  const lastSeed = messages.findLastIndex((message) => message.seed)

  useEffect(() => {
    try {
      window.sessionStorage.setItem(chatStorageKey, JSON.stringify(messages))
    } catch {
      // Storage can be unavailable (private mode); the chat still works for this page.
    }
  }, [messages])

  useEffect(() => {
    const pendingTimers = timers.current
    return () => pendingTimers.forEach((timer) => window.clearTimeout(timer))
  }, [])

  // Keep the newest message in view.
  useEffect(() => {
    if (open && listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight
  }, [open, messages, pending])

  const close = () => {
    setOpen(false)
    launcherRef.current?.focus()
  }

  // Opening moves focus into the chat. On mobile it is a modal: focus stays inside and the page behind doesn't scroll.
  useEffect(() => {
    if (!open) return undefined
    if (isDesktop) inputRef.current?.focus()
    else panelRef.current?.focus()

    const onKeyDown = (event) => {
      const panel = panelRef.current
      if (!panel) return
      const inChat = panel.contains(document.activeElement) || document.activeElement === launcherRef.current
      if (event.key === 'Escape' && (!isDesktop || inChat)) {
        setOpen(false)
        launcherRef.current?.focus()
        return
      }
      if (event.key !== 'Tab' || isDesktop) return
      const items = [...panel.querySelectorAll(focusable)].filter((item) => item.offsetParent !== null)
      if (items.length === 0) return
      const first = items[0]
      const last = items[items.length - 1]
      const active = document.activeElement
      if (event.shiftKey && (active === first || !panel.contains(active) || active === panel)) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && (active === last || !panel.contains(active))) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)

    const { body } = document
    const previousOverflow = body.style.overflow
    if (!isDesktop) body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      body.style.overflow = previousOverflow
    }
  }, [open, isDesktop])

  const newMessage = (fields) => ({ id: `m-${Date.now()}-${nextId.current++}`, time: chatTime(), ...fields })

  const send = (text) => {
    const trimmed = text.trim()
    if (!trimmed) return
    setMessages((current) => [...current, newMessage({ from: 'user', text: trimmed })])
    setPending((current) => current + 1)
    const reply = replyTo(trimmed, { product: pageProduct })
    timers.current.push(
      window.setTimeout(() => {
        setMessages((current) => [...current, newMessage({ from: 'support', ...reply })])
        setPending((current) => current - 1)
      }, replyDelay),
    )
  }

  const submit = (event) => {
    event.preventDefault()
    send(draft)
    setDraft('')
    inputRef.current?.focus()
  }

  // Following a link out of the full-screen mobile chat closes it so the page shows.
  const onNavigate = () => {
    if (!isDesktop) setOpen(false)
  }

  // The mobile product buy bar and basket checkout bar sit at the bottom: lift the launcher above them.
  // The previous home layout has its own WhatsApp button on mobile.
  const raised = Boolean(productMatch) || (pathname === '/cart' && count > 0)
  const hiddenOnMobile = pathname === '/home-classic'

  return (
    <>
      {open && (
        <section
          ref={panelRef}
          id={panelId}
          role="dialog"
          aria-modal={isDesktop ? undefined : true}
          aria-labelledby={titleId}
          tabIndex={-1}
          className="fixed inset-0 z-[55] flex flex-col bg-[#f2f0e8] outline-none lg:inset-auto lg:right-6 lg:bottom-11 lg:z-40 lg:h-[clamp(360px,calc(100dvh-176px),648px)] lg:w-[380px] lg:overflow-hidden lg:rounded-[14px] lg:border lg:border-line lg:bg-white lg:shadow-[0_24px_60px_0_#0000002e]"
        >
          <header className="flex shrink-0 items-center gap-3 bg-[#128c54] px-4 py-[14px] lg:p-[18px]">
            <button type="button" aria-label={chatCopy.close} onClick={close} className={`-m-2 rounded-[10px] p-2 outline-white lg:hidden ${focusRing}`}>
              <Icon src={backIcon} />
            </button>
            <span aria-hidden className="flex size-[38px] shrink-0 items-center justify-center rounded-full bg-white text-[11px] leading-[1.5] font-bold text-[#128c54] lg:size-10">
              {chatCopy.avatar}
            </span>
            <div className="min-w-0 flex-1 leading-[1.5]">
              <h2 id={titleId} className="truncate text-[15px] font-semibold text-white">
                {chatCopy.title}
              </h2>
              <p className="truncate text-[12px] text-[#d9f2e5]">
                <span className="lg:hidden">{chatCopy.statusShort}</span>
                <span className="hidden lg:inline">{chatCopy.status}</span>
              </p>
            </div>
            <button type="button" aria-label={chatCopy.close} onClick={close} className={`-m-2 hidden rounded-[10px] p-2 outline-white lg:block ${focusRing}`}>
              <Icon src={closeIcon} />
            </button>
          </header>

          <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-[#f2f0e8] p-4 lg:p-[18px]">
            <ul role="log" aria-live="polite" aria-label="Conversation" className="flex flex-col gap-2.5">
              {messages.map((message, index) => (
                <FragmentWithCard key={message.id} showCard={index === lastSeed} product={product} onNavigate={onNavigate}>
                  <Bubble message={message} whatsAppLink={whatsAppLink} onNavigate={onNavigate} />
                </FragmentWithCard>
              ))}
              {pending > 0 && (
                <li className="flex justify-start">
                  <span className="flex items-center gap-1 rounded-[14px] bg-white px-[14px] py-[14px] lg:border lg:border-line">
                    <span className="sr-only">{chatCopy.typing}</span>
                    {[0, 1, 2].map((dot) => (
                      <span key={dot} aria-hidden style={{ animationDelay: `${dot * 160}ms` }} className="size-1.5 animate-pulse rounded-full bg-[#6b6b6b]" />
                    ))}
                  </span>
                </li>
              )}
            </ul>
          </div>

          <ul aria-label={chatCopy.quickRepliesLabel} className="flex shrink-0 flex-wrap gap-2 bg-white px-3 pt-3 lg:px-[18px] lg:py-3">
            {quickReplies.map((reply) => (
              <li key={reply}>
                <button
                  type="button"
                  onClick={() => send(reply)}
                  className={`rounded-[10px] border border-line px-3 py-[7px] text-[12px] leading-[1.5] font-medium text-[#111] transition-colors hover:bg-[#f5f5f5] ${focusRing}`}
                >
                  {reply}
                </button>
              </li>
            ))}
          </ul>

          <form onSubmit={submit} className="flex shrink-0 items-center gap-2.5 bg-white p-3 lg:border-t lg:border-line lg:px-[18px] lg:py-[14px]">
            <input
              ref={inputRef}
              type="text"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              aria-label={chatCopy.inputLabel}
              placeholder={isDesktop ? chatCopy.placeholder : chatCopy.placeholderShort}
              autoComplete="off"
              maxLength={500}
              enterKeyHint="send"
              className="min-w-0 flex-1 rounded-[10px] bg-[#f5f5f5] px-[14px] py-[11px] text-[14px] leading-[1.5] text-[#111] outline-none placeholder:text-[#6b6b6b] focus-visible:ring-2 focus-visible:ring-[#128c54] lg:rounded-md lg:bg-transparent lg:px-0 lg:py-1.5"
            />
            <button
              type="submit"
              className={`shrink-0 rounded-[10px] bg-[#128c54] px-[14px] py-[11px] text-[13px] leading-[1.5] font-semibold text-white transition-colors hover:bg-[#0f7646] lg:py-2 ${focusRing}`}
            >
              {chatCopy.send}
            </button>
          </form>

          <p className="shrink-0 bg-white px-3 pb-4 text-center text-[11px] leading-[1.5] text-[#6b6b6b] lg:px-2 lg:pb-0 lg:text-left">
            <a href={whatsAppLink} target="_blank" rel="noreferrer" className={`rounded-sm font-medium text-[#128c54] underline underline-offset-2 hover:text-[#0f7646] ${focusRing}`}>
              {chatCopy.continueOnWhatsApp}
            </a>
            {` · ${chatCopy.whatsAppNote}`}
          </p>
        </section>
      )}

      <button
        ref={launcherRef}
        type="button"
        aria-label={open ? chatCopy.launcherClose : chatCopy.launcherOpen}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => (open ? close() : setOpen(true))}
        className={`fixed right-4 z-40 size-14 items-center justify-center rounded-full bg-[#128c54] shadow-[0_8px_24px_0_#0000002e] transition-colors hover:bg-[#0f7646] lg:right-6 lg:bottom-6 lg:flex ${raised ? 'bottom-[88px]' : 'bottom-4'} ${hiddenOnMobile ? 'hidden' : 'flex'} ${focusRing}`}
      >
        <Icon src={open ? launcherCloseIcon : launcherIcon} />
      </button>
    </>
  )
}

// A message, followed by the product card when it is the last one of the seeded history.
function FragmentWithCard({ showCard, product, onNavigate, children }) {
  return (
    <>
      {children}
      {showCard && product && (
        <li className="flex justify-start">
          <Link
            to={`/products/${product.slug}`}
            onClick={onNavigate}
            className={`flex max-w-full items-start gap-2.5 rounded-[14px] bg-white p-2.5 transition-colors hover:bg-[#fafafa] lg:border lg:border-line ${focusRing}`}
          >
            <span className="relative size-[52px] shrink-0 overflow-hidden rounded-[10px] bg-[#f5f5f5]">
              <img src={product.photo?.src ?? product.image} alt="" className={`absolute inset-0 size-full object-cover ${product.photo?.blend ? 'mix-blend-multiply' : ''}`} />
            </span>
            <span className="flex min-w-0 flex-col leading-[1.5]">
              <span className="truncate text-[13px] font-semibold text-[#111]">{product.shortName && product.name.length > 28 ? product.shortName : product.name}</span>
              <span className="text-[12px] text-[#6b6b6b]">{`${formatPrice(product.price)} · ${chatCopy.viewProduct}`}</span>
            </span>
          </Link>
        </li>
      )}
    </>
  )
}

export default ChatWidget

import { useEffect, useState } from 'react'
import { referralProgram } from '../data/account'

const focus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'

// Clipboard API where the browser allows it, otherwise the old select-and-copy way.
const copyText = async (text) => {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const field = document.createElement('textarea')
    field.value = text
    field.setAttribute('readonly', '')
    field.style.position = 'fixed'
    field.style.opacity = '0'
    document.body.appendChild(field)
    field.select()
    let copied = false
    try {
      copied = document.execCommand('copy')
    } catch {
      copied = false
    }
    field.remove()
    return copied
  }
}

// The referral link with its copy button, and the WhatsApp share button. `link` has no scheme ("homeandco.com.gh/?ref=AMA-7K2Q").
function ReferShare({ link }) {
  // null | 'copied' | 'failed'
  const [result, setResult] = useState(null)

  useEffect(() => {
    if (!result) return undefined
    const timer = setTimeout(() => setResult(null), 2500)
    return () => clearTimeout(timer)
  }, [result])

  const url = `${window.location.protocol}//${link}`
  const copy = async () => setResult((await copyText(url)) ? 'copied' : 'failed')
  const label = result === 'copied' ? 'Copied' : 'Copy link'
  const whatsapp = `https://wa.me/?text=${encodeURIComponent(`${referralProgram().message} ${url}`)}`

  return (
    <div className="flex w-full flex-col gap-3 lg:w-auto lg:items-start lg:gap-4">
      <div className="flex w-full gap-2.5 lg:w-auto">
        <p className="flex min-w-0 flex-1 items-center rounded-[10px] bg-[#292929] px-[14px] py-3 text-[14px] leading-[1.5] font-medium text-white lg:flex-none lg:px-[18px] lg:py-[14px] lg:text-[15px]">
          <span className="sr-only">Your referral link: </span>
          <span className="truncate">{link}</span>
        </p>
        <button
          type="button"
          onClick={copy}
          className={`shrink-0 rounded-[10px] bg-white px-4 py-3 text-[14px] leading-[1.5] font-semibold whitespace-nowrap text-[#111] transition-colors hover:bg-[#f5f5f5] lg:min-w-[108px] lg:px-5 lg:py-[14px] ${focus}`}
        >
          <span className="lg:hidden">{result === 'copied' ? 'Copied' : 'Copy'}</span>
          <span className="hidden lg:inline">{label}</span>
        </button>
      </div>
      <a
        href={whatsapp}
        target="_blank"
        rel="noreferrer"
        className={`flex w-full justify-center rounded-[10px] bg-[#128c54] px-5 py-[13px] text-[14px] leading-[1.5] font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#0f7646] lg:w-auto ${focus}`}
      >
        Share on WhatsApp
      </a>
      <p role="status" className="sr-only">
        {result === 'copied' && 'Referral link copied'}
        {result === 'failed' && 'Could not copy the link. Select it and copy it by hand.'}
      </p>
      {result === 'failed' && <p className="text-[13px] leading-[1.5] text-[#b3b3b3]">Couldn’t copy automatically. Press and hold the link to copy it.</p>}
    </div>
  )
}

export default ReferShare

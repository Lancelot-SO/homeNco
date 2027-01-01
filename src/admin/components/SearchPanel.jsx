import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import searchIcon from '../assets/icons/search-ink-16.svg'
import { searchAdmin } from '../data/search'
import { useAdmin } from '../session/admin'
import Overlay from './Overlay'
import StatusPill from './StatusPill'
import { focusRing } from './styles'
import { useDismiss } from './useDismiss'

// Search across customers, orders and products, opened from the top bar.
function SearchPanel({ onClose }) {
  const [query, setQuery] = useState('')
  useDismiss(onClose, { lockScroll: true })
  const { storeId } = useAdmin()
  // What was found for which query: results that arrive late for an older query are not shown.
  const [found, setFound] = useState({ query: '', groups: [] })
  const wanted = query.trim()
  useEffect(() => {
    if (wanted.length < 2) return undefined
    let current = true
    const timer = window.setTimeout(() => searchAdmin(wanted, storeId).then((groups) => current && setFound({ query: wanted, groups })), 250)
    return () => {
      current = false
      window.clearTimeout(timer)
    }
  }, [wanted, storeId])
  const searched = wanted.length >= 2 && found.query === wanted
  const groups = searched ? found.groups : []

  return (
    <Overlay onClose={onClose}>
      <div role="dialog" aria-label="Search" className="fixed top-3 left-4 z-50 flex max-h-[calc(100vh-24px)] w-[640px] max-w-[calc(100%-32px)] flex-col gap-1 overflow-y-auto rounded-[16px] border border-line bg-white p-3 shadow-[0_16px_40px_0_#00000029] lg:left-[280px]">
        <label className="flex items-center gap-2.5 rounded-[12px] border border-brand px-[14px] py-3">
          <img src={searchIcon} alt="" className="shrink-0" />
          <span className="sr-only">Search orders, products, customers</span>
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search orders, products, customers…"
            autoComplete="off"
            spellCheck={false}
            className="min-w-0 flex-1 bg-transparent text-[14px] font-medium text-[#111] outline-none placeholder:font-normal placeholder:text-[#7a7772] [&::-webkit-search-cancel-button]:hidden"
          />
          <button type="button" onClick={onClose} className={`rounded-[4px] text-[11px] font-semibold text-[#6b6b6b] hover:text-[#111] ${focusRing}`}>
            esc
          </button>
        </label>
        <div aria-live="polite" className="flex flex-col gap-1">
          {!searched && <p className="p-2.5 text-[13px] text-[#6b6b6b]">{wanted.length >= 2 ? 'Searching…' : 'Type a name, phone number, order number or product.'}</p>}
          {searched && groups.length === 0 && <p className="p-2.5 text-[13px] text-[#6b6b6b]">Nothing matches “{query.trim()}”.</p>}
          {groups.map((group) => (
            <section key={group.label} className="flex flex-col gap-1">
              <h2 className="text-[11px] font-semibold text-[#6b6b6b]">{group.label}</h2>
              {group.items.map((item) => (
                <Link key={item.to} to={item.to} onClick={onClose} className={`flex items-center gap-3 rounded-[10px] p-2.5 transition-colors hover:bg-[#f5f5f5] ${focusRing}`}>
                  <span className="flex shrink-0 rounded-[8px] bg-[#f5f5f5] p-[7px]">
                    <img src={group.icon} alt="" />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="truncate text-[14px] font-semibold text-[#111]">{item.title}</span>
                    <span className="truncate text-[12px] text-[#6b6b6b]">{item.detail}</span>
                  </span>
                  {item.status && <StatusPill tone={item.tone}>{item.status}</StatusPill>}
                </Link>
              ))}
            </section>
          ))}
        </div>
      </div>
    </Overlay>
  )
}

export default SearchPanel

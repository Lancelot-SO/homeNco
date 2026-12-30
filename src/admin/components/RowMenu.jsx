import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import moreIcon from '../assets/icons/more-16.svg'
import { focusRing } from './styles'

// "More" button at the end of a table row, with a small menu of links: [{ label, to }].
function RowMenu({ label, items }) {
  const [open, setOpen] = useState(false)
  const root = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    const pointerDown = (event) => {
      if (!root.current?.contains(event.target)) setOpen(false)
    }
    const keyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false)
        root.current?.querySelector('button')?.focus()
      }
    }
    document.addEventListener('pointerdown', pointerDown)
    document.addEventListener('keydown', keyDown)
    return () => {
      document.removeEventListener('pointerdown', pointerDown)
      document.removeEventListener('keydown', keyDown)
    }
  }, [open])

  return (
    <div ref={root} className="relative z-10">
      <button
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className={`flex size-8 items-center justify-center rounded-[10px] border border-[#e7e5e1] bg-white transition-colors hover:bg-[#f6f5f3] ${focusRing}`}
      >
        <img src={moreIcon} alt="" />
      </button>
      {open && (
        <div role="menu" className="absolute top-full right-0 z-20 mt-1 flex min-w-[180px] flex-col rounded-[12px] border border-line bg-white p-1 shadow-[0_12px_32px_0_#00000024]">
          {items.map((item) => (
            <Link key={item.to} to={item.to} role="menuitem" className={`rounded-[8px] px-3 py-2 text-[13px] font-medium whitespace-nowrap text-[#111] hover:bg-[#f5f5f5] ${focusRing}`}>
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

export default RowMenu

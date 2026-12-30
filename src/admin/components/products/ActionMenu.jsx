import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import moreIcon from '../../assets/products/more-15.svg'
import { focusRing } from '../styles'

// "More" button at the end of a row with a small menu. Items are links ({ label, to }) or actions
// ({ label, onClick, danger? }); the shared RowMenu only takes links. `up` opens it above the button, for the last
// rows of a table whose card would otherwise cut it off.
function ActionMenu({ label, items, up = false }) {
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

  const itemClass = (danger) => `rounded-[8px] px-3 py-2 text-left text-[13px] font-medium whitespace-nowrap hover:bg-[#f5f5f5] ${danger ? 'text-[#b42318]' : 'text-[#111]'} ${focusRing}`

  // Raised while open so the menu covers the buttons of the rows below it.
  return (
    <div ref={root} className={`relative ${open ? 'z-30' : 'z-10'}`}>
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
        <div role="menu" className={`absolute right-0 z-20 flex min-w-[180px] flex-col rounded-[12px] border border-line bg-white p-1 shadow-[0_12px_32px_0_#00000024] ${up ? 'bottom-full mb-1' : 'top-full mt-1'}`}>
          {items.map((item) =>
            item.to ? (
              <Link key={item.label} to={item.to} role="menuitem" className={itemClass(false)}>
                {item.label}
              </Link>
            ) : (
              <button
                key={item.label}
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false)
                  item.onClick()
                }}
                className={itemClass(item.danger)}
              >
                {item.label}
              </button>
            ),
          )}
        </div>
      )}
    </div>
  )
}

export default ActionMenu

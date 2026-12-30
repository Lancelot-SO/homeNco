import { Link } from 'react-router'
import checkIcon from '../assets/icons/check-18.svg'
import plusIcon from '../assets/icons/plus-18.svg'
import { stores } from '../data/stores'
import { useAdmin } from '../session/admin'
import Overlay from './Overlay'
import { focusRing } from './styles'
import { useDismiss } from './useDismiss'

// Store switcher menu, opened from the sidebar.
// `anchor` is the switcher button's box: the menu hangs below it, fixed so the scrolling sidebar cannot clip it.
function StoreMenu({ anchor, onClose }) {
  const { storeId, switchStore } = useAdmin()
  useDismiss(onClose)

  const choose = (id) => {
    switchStore(id)
    onClose()
  }

  return (
    <Overlay onClose={onClose}>
      <div role="menu" aria-label="Switch store" style={{ top: anchor.bottom + 8, left: anchor.left }} className="fixed z-50 flex w-[300px] flex-col gap-1 rounded-[16px] border border-line bg-white p-2 shadow-[0_12px_32px_0_#00000024]">
        {stores.map((store) => {
          const current = store.id === storeId
          return (
            <button
              key={store.id}
              type="button"
              role="menuitemradio"
              aria-checked={current}
              autoFocus={current}
              onClick={() => choose(store.id)}
              className={`flex w-full items-center gap-3 rounded-[10px] p-2.5 text-left transition-colors hover:bg-[#f5f5f5] ${focusRing} ${current ? 'bg-[#f5f5f5]' : ''}`}
            >
              <span className={`flex shrink-0 rounded-[10px] p-2 ${current ? 'bg-brand' : 'bg-[#f5f5f5]'}`}>
                {/* Each icon is exported for one background only, so it is flipped for the other. */}
                <img src={store.icon} alt="" className={store.iconOnDark === current ? '' : 'invert'} />
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="truncate text-[14px] font-semibold text-[#111]">{store.name}</span>
                <span className="truncate text-[12px] text-[#6b6b6b]">
                  {store.category} · {store.products} products
                </span>
              </span>
              {current && <img src={checkIcon} alt="" className="shrink-0" />}
            </button>
          )
        })}
        <div className="h-px w-full bg-line" />
        <Link to="/admin/settings/stores/new" role="menuitem" onClick={onClose} className={`flex w-full items-center gap-3 rounded-[10px] p-2.5 transition-colors hover:bg-[#f5f5f5] ${focusRing}`}>
          <span className="flex shrink-0 rounded-[10px] border border-line p-2">
            <img src={plusIcon} alt="" />
          </span>
          <span className="flex flex-col gap-0.5">
            <span className="text-[14px] font-semibold text-[#111]">Add the new collection</span>
            <span className="text-[12px] text-[#6b6b6b]">Set up a fourth store</span>
          </span>
        </Link>
      </div>
    </Overlay>
  )
}

export default StoreMenu

import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import chevronDown from '../assets/mobile/chevron-down-16.svg'
import chevronRight from '../assets/mobile/chevron-right-16.svg'
import logoutIcon from '../assets/mobile/logout-red-18.svg'
import potIcon from '../assets/mobile/pot-white-20.svg'
import userIcon from '../assets/mobile/user-18.svg'
import PageHeader from '../components/PageHeader'
import StoreMenu from '../components/StoreMenu'
import { focusRing } from '../components/styles'
import { moreGroups } from '../data/mobileNav'
import { useAdmin } from '../session/admin'

const row = `flex w-full items-center gap-3 p-[14px] text-left text-[14px] font-medium text-[#111] ${focusRing}`
const list = 'overflow-hidden rounded-[16px] border border-line bg-white'

// The phone layout's "More" tab: the store switcher and every section that has no tab of its own.
function More() {
  const { store, signOut } = useAdmin()
  const navigate = useNavigate()
  const switcher = useRef(null)
  const [anchor, setAnchor] = useState(null)

  const leave = () => {
    signOut()
    navigate('/admin/sign-in')
  }

  return (
    <div className="flex w-full max-w-[560px] flex-col gap-3">
      <PageHeader title="More" mobileSubtitle="" />
      <button ref={switcher} type="button" aria-haspopup="menu" aria-expanded={Boolean(anchor)} onClick={() => setAnchor(switcher.current.getBoundingClientRect())} className={`flex items-center gap-3 rounded-[16px] border border-line bg-white p-[14px] text-left ${focusRing}`}>
        <span className="flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-brand">
          <img src={potIcon} alt="" />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="truncate text-[14px] font-semibold text-[#111]">{store.name}</span>
          <span className="text-[12px] text-[#6b6b6b]">Tap to switch store</span>
        </span>
        <img src={chevronDown} alt="" className="shrink-0" />
      </button>
      {anchor && <StoreMenu anchor={anchor} onClose={() => setAnchor(null)} />}
      {moreGroups.map((group) => (
        <section key={group.label} className="flex flex-col gap-3">
          <h2 className="text-[11px] font-semibold text-[#6b6b6b]">{group.label}</h2>
          <ul className={list}>
            {group.items.map((item) => (
              <li key={item.to} className="border-t border-line first:border-t-0">
                <Link to={item.to} className={row}>
                  <img src={item.icon} alt="" className="shrink-0" />
                  <span className="min-w-0 flex-1">{item.label}</span>
                  {item.note && <span className="shrink-0 text-[13px] font-semibold text-[#6b6b6b]">{item.note}</span>}
                  <img src={chevronRight} alt="" className="shrink-0" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <ul className={list}>
        <li>
          <Link to="/admin/profile" className={row}>
            <img src={userIcon} alt="" className="shrink-0" />
            <span className="min-w-0 flex-1">My profile</span>
            <img src={chevronRight} alt="" className="shrink-0" />
          </Link>
        </li>
      </ul>
      <button type="button" onClick={leave} className={`flex items-center gap-2.5 rounded-[10px] border border-line bg-white p-[14px] text-[14px] font-semibold text-[#b42318] ${focusRing}`}>
        <img src={logoutIcon} alt="" className="shrink-0" />
        Sign out
      </button>
    </div>
  )
}

export default More

import { Link } from 'react-router'
import { accountTabs } from '../data/account'
import { chipOff, chipOn } from './orderHistoryStyles'

const focus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

// The account overview draws the tabs as grey chips on mobile and as one segmented control on desktop.
const segment = `shrink-0 rounded-[10px] px-[14px] py-2 text-[13px] leading-[normal] font-medium whitespace-nowrap transition-colors lg:px-4 lg:py-[9px] lg:text-[14px] lg:leading-[1.4] ${focus}`
const segmentOn = `${segment} bg-brand text-white`
const segmentOff = `${segment} bg-[#f5f5f5] text-[#111] hover:bg-line lg:bg-transparent lg:text-[#5b5853] lg:hover:bg-transparent lg:hover:text-[#1f1d1a]`

// The account section's tabs; `active` is an id from accountTabs. `variant`: 'chips' (default) or 'segmented'.
function AccountTabs({ active, variant = 'chips', className = '' }) {
  const segmented = variant === 'segmented'
  const [on, off] = segmented ? [segmentOn, segmentOff] : [chipOn, chipOff]
  return (
    <nav aria-label="Account" className={`gap-2 ${segmented ? 'lg:gap-1 lg:rounded-[10px] lg:bg-[#f5f5f5] lg:p-1' : ''} ${className}`}>
      {accountTabs.map((tab) => (
        <Link key={tab.id} to={tab.to} aria-current={tab.id === active ? 'page' : undefined} className={tab.id === active ? on : off}>
          {tab.label}
        </Link>
      ))}
    </nav>
  )
}

export default AccountTabs

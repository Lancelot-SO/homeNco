import { useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAccount } from '../account/account'
import AccountActiveOrder from '../components/AccountActiveOrder'
import AccountDetails from '../components/AccountDetails'
import AccountRecentOrders from '../components/AccountRecentOrders'
import AccountTabs from '../components/AccountTabs'
import AccountWishlist from '../components/AccountWishlist'
import MobilePageBar from '../components/MobilePageBar'
import { useReferrals } from '../account/referrals'
import { firstName, memberSinceLabel, overviewCopy, referralStats } from '../data/account'
import { isInProgress } from '../data/orderHistory'
import { useOrders } from '../orders/orders'
import { useWishlist } from '../../../shared/context/wishlist'

const focus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'
const panel = 'rounded-[12px] border border-line bg-white p-4 lg:px-[22px] lg:py-5'
const caption = 'text-[12px] leading-[1.45] text-[#6b6b6b] lg:leading-[1.4]'

function Stat({ to, label, value, note }) {
  return (
    <Link to={to} className={`${panel} flex min-w-0 flex-1 flex-col gap-0.5 transition-colors hover:border-[#111] lg:gap-1 ${focus}`}>
      <span className={`${caption} font-medium lg:font-normal lg:text-[#7a7772]`}>{label}</span>
      <span className="text-[32px] leading-[1.15] font-semibold tracking-[-0.015em] text-[#111] lg:text-[52px] lg:leading-none lg:font-bold lg:tracking-[-0.03em] lg:text-[#1f1d1a]">{value}</span>
      <span className={`${caption} lg:text-[#5b5853]`}>{note}</span>
    </Link>
  )
}

// Account overview: greeting, the order on its way, a few numbers, recent orders, the wishlist (desktop) and saved details.
function Account() {
  const { user, signOut } = useAccount()
  const { orders } = useOrders()
  const wishlist = useWishlist()
  const navigate = useNavigate()

  const since = memberSinceLabel(user)
  const name = firstName(user)
  const credit = referralStats(useReferrals())
  const priceDrops = wishlist.items.filter((item) => item.oldPrice > item.price).length

  // Signing out while this page is still showing would make the account gate send the visitor to the
  // sign-in page, so go home first and sign out as the page leaves.
  const leaving = useRef(false)
  useEffect(
    () => () => {
      if (leaving.current) signOut()
    },
    [signOut],
  )
  const leave = () => {
    leaving.current = true
    navigate('/')
  }

  return (
    <>
      <MobilePageBar title="Account" backTo="/" />
      <div className="flex flex-col gap-5 px-4 pt-2 pb-10 lg:gap-0 lg:px-14 lg:pt-0 lg:pb-24">
        <header className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between lg:gap-6 lg:pt-[55px]">
          <div className="flex min-w-0 flex-col gap-1 lg:gap-1.5">
            {since && <p className="text-[13px] leading-[1.45] text-[#6b6b6b] lg:text-[12px] lg:leading-[1.4] lg:text-[#7a7772]">Member since {since}</p>}
            <h1 className="text-[32px] leading-[1.15] font-semibold tracking-[-0.015em] [overflow-wrap:anywhere] text-[#111] lg:text-[40px] lg:leading-[1.12] lg:text-[#1f1d1a]">
              {overviewCopy.greeting}
              {name && `, ${name}`}.
            </h1>
          </div>
          <AccountTabs active="overview" variant="segmented" className="-mx-4 flex overflow-x-auto px-4 [scrollbar-width:none] lg:mx-0 lg:shrink-0 lg:overflow-visible" />
        </header>

        <div className="flex flex-col gap-5 lg:mt-[60px] lg:flex-row lg:items-center lg:gap-3">
          <AccountActiveOrder order={orders.find(isInProgress)} />
          <div className="flex min-w-0 flex-1 flex-col gap-5 lg:gap-3">
            <div className="flex gap-3">
              <Stat to="/orders" label="Orders placed" value={orders.length} note={since ? `since ${since}` : 'so far'} />
              <Stat
                to="/wishlist"
                label="Saved items"
                value={wishlist.count}
                note={priceDrops ? `${priceDrops} dropped in price` : wishlist.count ? 'in your wishlist' : 'Nothing saved yet'}
              />
            </div>
            <section aria-labelledby="account-credit" className={`${panel} flex items-center gap-3 lg:gap-4`}>
              <div className="flex min-w-0 flex-1 flex-col gap-0.5 lg:gap-1">
                <h2 id="account-credit" className={`${caption} font-medium lg:font-normal lg:text-[#5b5853]`}>
                  HOME &amp; CO. credit
                </h2>
                <p className="text-[24px] leading-[1.15] font-semibold tracking-[-0.015em] text-[#111] lg:text-[40px] lg:leading-none lg:font-bold lg:tracking-[-0.02em] lg:text-[#1f1d1a]">{credit.creditLabel}</p>
                <p className={`${caption} lg:text-[#5b5853]`}>
                  {credit.source}
                  {credit.credit > 0 && ' · applied at checkout'}
                </p>
              </div>
              <Link
                to="/account/refer"
                className={`shrink-0 rounded-[10px] bg-brand px-[14px] py-2 text-[13px] leading-[normal] font-medium whitespace-nowrap text-white transition-colors hover:bg-[#5a2410] lg:px-[18px] lg:py-2.5 lg:text-[14px] lg:leading-none lg:font-semibold ${focus}`}
              >
                Invite<span className="hidden lg:inline"> friends</span>
              </Link>
            </section>
          </div>
        </div>

        <div className="lg:mt-[85px]">
          <AccountRecentOrders orders={orders.slice(0, 3)} />
        </div>
        <div className="hidden lg:mt-[100px] lg:block">
          <AccountWishlist />
        </div>
        <div className="lg:mt-12">
          <AccountDetails />
        </div>

        <button
          type="button"
          onClick={leave}
          className={`rounded-[10px] border border-line bg-white px-5 py-4 text-[15px] leading-[normal] font-semibold text-[#111] transition-colors hover:border-[#111] lg:mt-8 lg:self-start lg:px-[22px] lg:py-3 lg:text-[14px] lg:leading-[1.5] ${focus}`}
        >
          Sign out
        </button>
      </div>
    </>
  )
}

export default Account

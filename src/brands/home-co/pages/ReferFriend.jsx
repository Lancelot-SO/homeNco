import { Link } from 'react-router'
import MobilePageBar from '../components/MobilePageBar'
import ReferShare from '../components/ReferShare'
import { useReferrals } from '../account/referrals'
import { friendSummary, referralLink, referralProgram as programme, referralStats } from '../data/account'

const focus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

// Refer a friend: the shopper's link, what it has earned so far, how it works and who has used it.
function ReferFriend() {
  const referrals = useReferrals()
  const referralProgram = programme()
  const referredFriends = referrals.friends
  const totals = referralStats(referrals)
  // Desktop labels are longer than the mobile tiles'.
  const stats = [
    { id: 'credit', value: totals.creditLabel, label: 'Credit available', shortLabel: 'Credit' },
    { id: 'joined', value: totals.joined, label: 'Friends joined', shortLabel: 'Joined' },
    { id: 'pending', value: totals.pending, label: 'Waiting for first order', shortLabel: 'Pending' },
  ]

  return (
    <>
      <MobilePageBar title="Refer a friend" backTo="/account" />
      <div className="flex flex-col gap-4 px-4 pt-2 pb-10 lg:gap-7 lg:px-14 lg:pt-10 lg:pb-24">
        <section aria-labelledby="refer-title" className="flex flex-col gap-3 overflow-hidden rounded-[14px] bg-[#111] p-5 lg:flex-row lg:items-center lg:gap-12 lg:p-12">
          <div className="flex min-w-0 flex-1 flex-col items-start gap-3 lg:gap-4">
            <p className="hidden text-[14px] leading-[1.5] font-semibold text-[#b3b3b3] lg:block">Refer a friend</p>
            <h1 id="refer-title" className="text-[26px] leading-[1.15] font-semibold tracking-[-0.015em] text-white lg:text-[48px] lg:leading-[1.1] lg:tracking-[-0.02em]">
              {referralProgram.title}
            </h1>
            <p className="text-[14px] leading-[1.5] text-[#b3b3b3] lg:max-w-[520px] lg:text-[16px]">
              <span className="lg:hidden">{referralProgram.mobileText}</span>
              <span className="hidden lg:inline">{referralProgram.text}</span>
            </p>
            {!referralProgram.on ? (
              <p className="text-[14px] font-medium text-white">The programme is paused at the moment. Credit you have already earned is still yours to spend.</p>
            ) : referrals.code ? (
              <ReferShare link={referralLink(referrals.code)} />
            ) : (
              <p className="text-[14px] text-[#b3b3b3]">{referrals.ready ? 'Referral links are for shopper accounts. Sign in with a shopper account to get yours.' : 'Getting your link…'}</p>
            )}
          </div>
          <dl className="hidden w-[320px] shrink-0 flex-col gap-3 lg:flex">
            {stats.map((stat) => (
              <div key={stat.id} className="flex flex-col-reverse gap-0.5 p-[18px] leading-[1.5]">
                <dt className="text-[13px] text-[#b3b3b3]">{stat.label}</dt>
                <dd className="text-[24px] font-semibold text-white">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <dl className="flex gap-2.5 lg:hidden">
          {stats.map((stat) => (
            <div key={stat.id} className="flex min-w-0 flex-1 flex-col-reverse rounded-[14px] bg-[#f5f5f5] p-[14px] leading-[1.5]">
              <dt className="text-[12px] text-[#6b6b6b]">{stat.shortLabel}</dt>
              <dd className="text-[18px] font-semibold whitespace-nowrap text-[#111]">{stat.shortValue ?? stat.value}</dd>
            </div>
          ))}
        </dl>

        <section aria-labelledby="refer-steps" className="hidden lg:block">
          <h2 id="refer-steps" className="sr-only">
            How it works
          </h2>
          <ol className="flex items-start gap-6">
            {referralProgram.steps.map((step, index) => (
              <li key={step.title} className="flex min-w-0 flex-1 flex-col gap-2 rounded-[14px] border border-line p-6">
                <span aria-hidden className="text-[28px] leading-[1.1] font-semibold tracking-[-0.02em] text-[#6b6b6b]">
                  {index + 1}
                </span>
                <h3 className="text-[18px] leading-[1.5] font-semibold text-[#111]">{step.title}</h3>
                <p className="max-w-[340px] text-[14px] leading-[1.5] text-[#4a4a4a]">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="refer-friends" className="flex flex-col leading-[1.5] lg:rounded-[14px] lg:border lg:border-line lg:p-6">
          <h2 id="refer-friends" className="text-[15px] font-semibold text-[#111] lg:text-[18px]">
            Your referrals
          </h2>
          {referredFriends.length === 0 ? (
            <p className="border-t border-line py-3 text-[13px] text-[#6b6b6b] lg:py-[14px]">No one has used your link yet. Share it to get started.</p>
          ) : (
            <ul>
              {referredFriends.map((friend) => {
                const summary = friendSummary(friend)
                return (
                  <li key={friend.id} className="flex items-center gap-2.5 border-t border-line py-3 lg:gap-3 lg:py-[14px]">
                    <div className="flex min-w-0 flex-1 flex-col lg:gap-0.5">
                      <p className="text-[14px] font-semibold text-[#111] lg:text-[15px]">{friend.name}</p>
                      <p className="text-[12px] text-[#6b6b6b] lg:text-[13px]">
                        <span className="lg:hidden">{summary.pending ? 'Waiting for first order' : summary.when}</span>
                        <span className="hidden lg:inline">
                          {summary.when} · {summary.note}
                        </span>
                      </p>
                    </div>
                    <p className={`shrink-0 text-[13px] font-semibold whitespace-nowrap lg:text-[14px] ${summary.pending ? 'text-[#6b6b6b]' : 'text-[#027a48]'}`}>{summary.amount}</p>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        <p className="text-[12px] leading-[1.5] text-[#6b6b6b]">
          {referralProgram.terms} Full terms in{' '}
          <Link to="/terms" className={`rounded-[4px] underline underline-offset-2 hover:text-[#111] ${focus}`}>
            Terms &amp; Conditions
          </Link>
          .
        </p>
      </div>
    </>
  )
}

export default ReferFriend

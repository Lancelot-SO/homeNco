import { useState } from 'react'
import Button from '../../components/Button'
import PageHeader from '../../components/PageHeader'
import SelectField from '../../components/SelectField'
import Toggle from '../../components/Toggle'
import AffixField from '../../components/discounts/AffixField'
import { card } from '../../components/styles'
import { creditExpiry, referralErrors, referralRules, referralStats, topReferrers } from '../../data/discounts'
import { formatGhs } from '../../data/orders'

const heading = 'text-[16px] font-semibold text-[#111]'
const switches = [
  { field: 'programmeOn', label: 'Programme on', description: 'Shown on the order confirmation page and in account' },
  { field: 'payAfterDelivery', label: 'Pay credit after delivery', description: 'Credit is added once the friend’s order is delivered' },
]

function Referrals() {
  const [rules, setRules] = useState(referralRules)
  // The header describes the programme as last saved, not as it is being typed.
  const [saved, setSaved] = useState(referralRules)
  const [errors, setErrors] = useState({})
  const [notice, setNotice] = useState('')

  const change = (field, value) => {
    setRules((current) => ({ ...current, [field]: value }))
    setNotice('')
    if (errors[field]) setErrors((current) => ({ ...current, [field]: '' }))
  }
  const money = (field, label) => <AffixField label={label} className="flex-1" prefix="GHS" inputMode="decimal" value={rules[field]} onChange={(event) => change(field, event.target.value)} error={errors[field]} />

  const save = (event) => {
    event.preventDefault()
    const next = referralErrors(rules)
    setErrors(next)
    if (Object.values(next).some(Boolean)) return
    setSaved(rules)
    setNotice(rules.programmeOn ? 'Referral rules saved.' : 'Referral rules saved. The programme is off, so customers will not see it.')
  }

  return (
    <form onSubmit={save} noValidate className="flex flex-col gap-6">
      <PageHeader title="Refer a friend" actions={<Button type="submit">Save</Button>}>
        Customers give {formatGhs(Number(saved.friendGets))} and get {formatGhs(Number(saved.customerGets))} when a friend places a first order.
      </PageHeader>
      <p role="status" className={notice ? '-my-2 text-[13px] font-medium text-[#027a48]' : 'sr-only'}>
        {notice}
      </p>
      <div className="flex flex-wrap items-stretch gap-4">
        {referralStats.map((stat) => (
          <div key={stat.label} className={`${card} flex min-w-0 flex-1 basis-[220px] flex-col gap-1.5 p-5 whitespace-nowrap`}>
            <p className="text-[13px] font-medium text-[#4a4a4a]">{stat.label}</p>
            <p className="text-[26px] font-semibold text-[#111]">{stat.value}</p>
            {stat.note && <p className="text-[12px] font-medium text-[#6b6b6b]">{stat.note}</p>}
          </div>
        ))}
      </div>
      <div className="flex flex-col items-start gap-6 lg:flex-row">
        <section aria-labelledby="admin-referral-rules" className={`${card} flex w-full min-w-0 flex-1 flex-col gap-4 p-6`}>
          <h2 id="admin-referral-rules" className={heading}>
            Rules
          </h2>
          <div className="flex flex-col gap-4 sm:flex-row">
            {money('friendGets', 'Friend gets')}
            {money('customerGets', 'Customer gets')}
          </div>
          <div className="flex flex-col gap-4 sm:flex-row">
            {money('minimumOrder', 'Minimum first order')}
            <SelectField label="Credit expires" className="flex-1" value={rules.expires} onChange={(value) => change('expires', value)} options={creditExpiry} />
          </div>
          {switches.map((entry) => (
            <div key={entry.field} className="flex items-center gap-4 border-t border-line py-[14px]">
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="text-[14px] font-semibold text-[#111]">{entry.label}</span>
                <span className="text-[12px] text-[#6b6b6b]">{entry.description}</span>
              </div>
              <Toggle checked={rules[entry.field]} onChange={(on) => change(entry.field, on)} aria-label={entry.label} />
            </div>
          ))}
        </section>
        <section aria-labelledby="admin-referral-top" className={`${card} flex w-full flex-col gap-4 p-6 lg:w-[380px] lg:shrink-0`}>
          <h2 id="admin-referral-top" className={heading}>
            Top referrers
          </h2>
          <ul className="flex flex-col gap-4">
            {topReferrers.map((referrer) => (
              <li key={referrer.name} className="flex items-center gap-2.5 whitespace-nowrap">
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="truncate text-[13px] font-semibold text-[#111]">{referrer.name}</span>
                  <span className="text-[12px] text-[#6b6b6b]">{referrer.friends} friends</span>
                </div>
                <span className="text-[13px] font-medium text-[#111]">{formatGhs(referrer.credit)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </form>
  )
}

export default Referrals

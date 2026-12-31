import { useState } from 'react'
import Field from '../../components/Field'
import SelectField from '../../components/SelectField'
import SettingsCard from '../../components/settings/SettingsCard'
import SettingsPage from '../../components/settings/SettingsPage'
import ToggleRow from '../../components/settings/ToggleRow'
import { paymentMethods, paystack, rateUpdates, settlementAccounts, usdRate } from '../../data/settings'
import { useSetting } from '../../data/settingsStore'

function PaymentSettings() {
  const [stored, saveStored] = useSetting('payments')
  const [account, setAccount] = useState(settlementAccounts[0])
  const [methods, setMethods] = useState(() => ({ ...Object.fromEntries(paymentMethods.map((method) => [method.id, method.on])), ...stored.methods }))
  const [rate, setRate] = useState(stored.rate ?? usdRate)
  const [update, setUpdate] = useState(stored.update ?? rateUpdates[0])
  const [errors, setErrors] = useState({})
  const [saved, setSaved] = useState(false)
  const manual = update === 'Manually'

  const change = (apply) => (value) => {
    apply(value)
    setSaved(false)
  }

  const save = async () => {
    const found = {
      methods: Object.values(methods).some(Boolean) ? '' : 'Keep at least one payment method on.',
      rate: !manual || Number(rate) > 0 ? '' : 'Enter how many GHS one USD is worth',
    }
    setErrors(found)
    if (Object.values(found).some(Boolean)) return setSaved(false)
    setSaved(!(await saveStored({ methods, rate, update })).error)
  }

  return (
    <SettingsPage title="Payments" description="How customers pay. Payments are processed by Paystack and settle to your bank." onSave={save} saved={saved && 'Payment settings saved.'} error={errors.methods}>
      <SettingsCard title="Paystack" description={paystack.status}>
        <div className="flex flex-col gap-4 sm:flex-row">
          {/* Only ever the masked key: the real one lives with Paystack and is never typed or kept here. */}
          <Field label="Public key" className="flex-1" value={paystack.publicKey} readOnly />
          <SelectField label="Settlement account" className="flex-1" value={account} onChange={change(setAccount)} options={settlementAccounts} />
        </div>
        <p className="rounded-[12px] bg-[#f5f5f5] p-[14px] text-[13px] font-medium text-[#4a4a4a]">{paystack.lastTest}</p>
      </SettingsCard>
      <SettingsCard title="Payment methods" description="Turn off any method you don’t want to offer.">
        <div className="flex flex-col">
          {paymentMethods.map((method) => (
            <ToggleRow key={method.id} title={method.name} description={method.detail} checked={methods[method.id]} onChange={change((on) => setMethods({ ...methods, [method.id]: on }))} />
          ))}
        </div>
      </SettingsCard>
      <SettingsCard title="Prices in USD" description="International visitors see an estimate in USD. They still pay in GHS.">
        <div className="flex flex-col gap-4 sm:flex-row">
          {manual ? (
            <Field label="Exchange rate (GHS for 1 USD)" className="flex-1" name="usd-rate" inputMode="decimal" value={rate} onChange={(event) => change(setRate)(event.target.value)} error={errors.rate} />
          ) : (
            <Field label="Exchange rate" className="flex-1" value={`1 USD = ${rate} GHS`} readOnly />
          )}
          <SelectField label="Update" className="flex-1" value={update} onChange={change(setUpdate)} options={rateUpdates} />
        </div>
      </SettingsCard>
    </SettingsPage>
  )
}

export default PaymentSettings

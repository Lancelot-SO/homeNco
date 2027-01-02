import { useState } from 'react'
import Field from '../../components/Field'
import SelectField from '../../components/SelectField'
import SettingsCard from '../../components/settings/SettingsCard'
import SettingsPage from '../../components/settings/SettingsPage'
import ToggleRow from '../../components/settings/ToggleRow'
import { paymentMethods, paystack, settlementAccounts } from '../../data/settings'
import { useSetting } from '../../data/settingsStore'

function PaymentSettings() {
  const [stored, saveStored] = useSetting('payments')
  const [account, setAccount] = useState(settlementAccounts[0])
  const [methods, setMethods] = useState(() => ({ ...Object.fromEntries(paymentMethods.map((method) => [method.id, method.on])), ...stored.methods }))
  const [errors, setErrors] = useState({})
  const [saved, setSaved] = useState(false)

  const change = (apply) => (value) => {
    apply(value)
    setSaved(false)
  }

  const save = async () => {
    const found = {
      methods: Object.values(methods).some(Boolean) ? '' : 'Keep at least one payment method on.',
    }
    setErrors(found)
    if (Object.values(found).some(Boolean)) return setSaved(false)
    setSaved(!(await saveStored({ methods })).error)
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
      <SettingsCard title="Payment methods" description="Turn off any method you don’t want to offer. Checkout offers only the methods that are on. Bank transfer and USSD are always offered.">
        <div className="flex flex-col">
          {paymentMethods.map((method) => (
            <ToggleRow key={method.id} title={method.name} description={method.detail} checked={methods[method.id]} onChange={change((on) => setMethods({ ...methods, [method.id]: on }))} />
          ))}
        </div>
      </SettingsCard>
    </SettingsPage>
  )
}

export default PaymentSettings

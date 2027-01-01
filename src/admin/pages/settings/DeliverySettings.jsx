import { useState } from 'react'
import { Link } from 'react-router'
import SelectField from '../../components/SelectField'
import { textLink } from '../../components/styles'
import SettingsCard from '../../components/settings/SettingsCard'
import SettingsPage from '../../components/settings/SettingsPage'
import ToggleRow from '../../components/settings/ToggleRow'
import { deliveryChoices, deliveryDefaults, deliveryOptions } from '../../data/settings'
import { useSetting } from '../../data/settingsStore'

// A stored value the list does not offer (the Delivery screen takes any time) is offered too.
const withValue = (choices, value) => (choices.includes(value) ? choices : [value, ...choices])

function DeliverySettings() {
  const [stored, saveStored] = useSetting('delivery')
  // The cut-off is the one the Delivery screen shows and checkout promises by.
  const [form, setForm] = useState({ cutOff: stored.cutoff ?? deliveryDefaults.cutOff, packing: stored.packing ?? deliveryDefaults.packing, days: stored.days ?? deliveryDefaults.days, pickup: stored.pickup ?? deliveryDefaults.pickup })
  const [options, setOptions] = useState(() => ({ ...Object.fromEntries(deliveryOptions.map((option) => [option.id, option.on])), ...stored.options }))
  const [saved, setSaved] = useState(false)

  const choose = (field) => (value) => {
    setForm({ ...form, [field]: value })
    setSaved(false)
  }

  return (
    <SettingsPage
      title="Delivery"
      description={
        <>
          Defaults for every zone. Edit prices per zone under{' '}
          <Link to="/admin/delivery" className={textLink}>
            Delivery
          </Link>
          .
        </>
      }
      onSave={async () => setSaved(!(await saveStored({ cutoff: form.cutOff, packing: form.packing, days: form.days, pickup: form.pickup, options })).error)}
      saved={saved && 'Delivery settings saved.'}
    >
      <SettingsCard title="Processing">
        <div className="flex flex-col gap-4 sm:flex-row">
          <SelectField label="Same-day cut-off" className="flex-1" value={form.cutOff} onChange={choose('cutOff')} options={withValue(deliveryChoices.cutOff, form.cutOff)} />
          <SelectField label="Packing time" className="flex-1" value={form.packing} onChange={choose('packing')} options={deliveryChoices.packing} />
        </div>
        <div className="flex flex-col gap-4 sm:flex-row">
          <SelectField label="Delivery days" className="flex-1" value={form.days} onChange={choose('days')} options={deliveryChoices.days} />
          <SelectField label="Pickup address" className="flex-1" value={form.pickup} onChange={choose('pickup')} options={deliveryChoices.pickup} />
        </div>
      </SettingsCard>
      <SettingsCard title="Options">
        <div className="flex flex-col">
          {deliveryOptions.map((option) => (
            <ToggleRow
              key={option.id}
              title={option.name}
              description={option.detail}
              checked={options[option.id]}
              onChange={(on) => {
                setOptions({ ...options, [option.id]: on })
                setSaved(false)
              }}
            />
          ))}
        </div>
      </SettingsCard>
    </SettingsPage>
  )
}

export default DeliverySettings

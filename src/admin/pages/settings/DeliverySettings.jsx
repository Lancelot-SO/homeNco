import { useState } from 'react'
import { Link } from 'react-router'
import SelectField from '../../components/SelectField'
import { textLink } from '../../components/styles'
import SettingsCard from '../../components/settings/SettingsCard'
import SettingsPage from '../../components/settings/SettingsPage'
import ToggleRow from '../../components/settings/ToggleRow'
import { deliveryChoices, deliveryDefaults, deliveryOptions } from '../../data/settings'

function DeliverySettings() {
  const [form, setForm] = useState(deliveryDefaults)
  const [options, setOptions] = useState(() => Object.fromEntries(deliveryOptions.map((option) => [option.id, option.on])))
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
      onSave={() => setSaved(true)}
      saved={saved && 'Delivery settings saved.'}
    >
      <SettingsCard title="Processing">
        <div className="flex flex-col gap-4 sm:flex-row">
          <SelectField label="Same-day cut-off" className="flex-1" value={form.cutOff} onChange={choose('cutOff')} options={deliveryChoices.cutOff} />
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

import { useState } from 'react'
import SelectField from '../../components/SelectField'
import IconField from '../../components/settings/IconField'
import SettingsCard from '../../components/settings/SettingsCard'
import SettingsPage from '../../components/settings/SettingsPage'
import ToggleRow from '../../components/settings/ToggleRow'
import { settingsTable } from '../../components/settings/table'
import { currencyChoices, estimateRates, taxes } from '../../data/settings'
import { useSetting } from '../../data/settingsStore'

const { headCell, cell } = settingsTable
const totalTax = taxes.reduce((sum, tax) => sum + tax.rate, 0)
// "US dollar (USD)" → "USD"; the "don't show" choice has no code.
const codeOf = (currency) => currency.match(/\((\w+)\)/)?.[1]

function CurrencySettings() {
  const [stored, saveStored] = useSetting('currency')
  const [form, setForm] = useState({ store: currencyChoices.store[0], estimates: stored.estimates ?? currencyChoices.estimates[0], rounding: stored.rounding ?? currencyChoices.rounding[0] })
  const [rates, setRates] = useState({ ...estimateRates, ...stored.rates })
  const [vatIncluded, setVatIncluded] = useState(stored.vatIncluded ?? true)
  const [rateError, setRateError] = useState('')
  const [saved, setSaved] = useState(false)
  const code = codeOf(form.estimates)

  const choose = (field) => (value) => {
    setForm({ ...form, [field]: value })
    setRateError('')
    setSaved(false)
  }

  const save = async () => {
    const error = !code || Number(rates[code]) > 0 ? '' : `Enter how many GHS one ${code} is worth`
    setRateError(error)
    if (error) return setSaved(false)
    setSaved(!(await saveStored({ estimates: form.estimates, rounding: form.rounding, rates, vatIncluded, taxRate: totalTax })).error)
  }

  return (
    <SettingsPage title="Currency & tax" description="How prices are shown and what tax is added." onSave={save} saved={saved && 'Currency and tax settings saved.'}>
      <SettingsCard title="Currency" description="The shop’s basket shows totals in GHS with an estimate in the currency you choose here.">
        <div className="flex flex-col gap-4 sm:flex-row">
          <SelectField label="Store currency" className="flex-1" value={form.store} onChange={choose('store')} options={currencyChoices.store} />
          <SelectField label="Show estimates in" className="flex-1" value={form.estimates} onChange={choose('estimates')} options={currencyChoices.estimates} />
        </div>
        <div className="flex flex-col gap-4 sm:flex-row">
          {code ? (
            <IconField
              label="Exchange rate"
              className="flex-1"
              name="exchange-rate"
              inputMode="decimal"
              prefix={`1 ${code} =`}
              mutedPrefix
              suffix="GHS"
              value={rates[code]}
              onChange={(event) => {
                setRates({ ...rates, [code]: event.target.value })
                setRateError('')
                setSaved(false)
              }}
              error={rateError}
            />
          ) : (
            <IconField label="Exchange rate" className="flex-1" value="Not needed" readOnly />
          )}
          <SelectField label="Rounding" className="flex-1" value={form.rounding} onChange={choose('rounding')} options={currencyChoices.rounding} />
        </div>
      </SettingsCard>
      <SettingsCard title="Tax" description="Ask your accountant which rates apply to your business.">
        <ToggleRow
          title="Prices include VAT"
          description="Totals in the shop say “incl. VAT”, and checkout shows how much of the total is tax"
          checked={vatIncluded}
          onChange={(on) => {
            setVatIncluded(on)
            setSaved(false)
          }}
        />
        <div className={settingsTable.frame}>
          <div className={settingsTable.scroll}>
            <table className={`${settingsTable.table} min-w-[480px]`}>
              <colgroup>
                <col />
                <col className="w-[116px]" />
                <col className="w-[240px]" />
              </colgroup>
              <thead>
                <tr className={settingsTable.headRow}>
                  <th scope="col" className={`${headCell} pl-5`}>
                    Tax
                  </th>
                  <th scope="col" className={`${headCell} text-right`}>
                    Rate
                  </th>
                  <th scope="col" className={`${headCell} pr-5`}>
                    Applies to
                  </th>
                </tr>
              </thead>
              <tbody>
                {taxes.map((tax) => (
                  <tr key={tax.name} className={settingsTable.row}>
                    <th scope="row" className={`${cell} pl-5 text-left font-semibold`}>
                      {tax.name}
                    </th>
                    <td className={`${cell} text-right`}>{tax.rate}%</td>
                    <td className={`${cell} pr-5`}>{tax.appliesTo}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <p className="text-[12px] text-[#6b6b6b]">These rates total {totalTax}% and are for reference. The shop charges the prices you set: no tax is added at checkout.</p>
      </SettingsCard>
    </SettingsPage>
  )
}

export default CurrencySettings

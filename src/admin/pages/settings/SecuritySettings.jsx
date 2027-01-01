import { useState } from 'react'
import checkIcon from '../../assets/settings/check-ink-16.svg'
import downloadIcon from '../../assets/settings/download-16.svg'
import Button from '../../components/Button'
import Modal, { ModalActions } from '../../components/Modal'
import SelectField from '../../components/SelectField'
import SettingsCard from '../../components/settings/SettingsCard'
import SettingsPage from '../../components/settings/SettingsPage'
import ToggleRow from '../../components/settings/ToggleRow'
import { settingsTable } from '../../components/settings/table'
import { downloadCsv } from '../../data/csv'
import { ordersCsvRows } from '../../data/orders'
import { backupChoices, recentActivity, signInOptions } from '../../data/settings'
import { useSetting, useSettings } from '../../data/settingsStore'
import { useOrders } from '../../session/orders'

const { headCell, cell } = settingsTable

// One file with the stores, the activity log and every order. (The team list joins it when this export reads from the database.)
const storeDataRows = (orders, stores) => [
  ['Stores'],
  ['Store', 'Sells', 'Address', 'Products', 'Status'],
  ...stores.map((store) => [store.name, store.category, store.address, store.products, store.status === 'live' ? 'Live' : 'Coming soon']),
  [],
  ['Recent activity'],
  ['When', 'Who', 'What', 'Where'],
  ...recentActivity.map((entry) => [entry.when, entry.who, entry.what, entry.where]),
  [],
  ['Orders'],
  ...ordersCsvRows(orders),
]

function SecuritySettings() {
  const { orders } = useOrders()
  const { stores } = useSettings()
  const [stored, saveStored] = useSetting('security')
  const [options, setOptions] = useState(() => ({ ...Object.fromEntries(signInOptions.map((option) => [option.id, option.on])), ...stored.options }))
  // The protection about to be switched off, while the admin is asked.
  const [turningOff, setTurningOff] = useState(null)
  const [backups, setBackups] = useState(stored.backups ?? { every: backupChoices.every[0], keep: backupChoices.keep[0] })
  const [backupDraft, setBackupDraft] = useState(null)
  const [notice, setNotice] = useState('')

  const setOption = (id, on) => {
    setOptions((current) => ({ ...current, [id]: on }))
    setNotice('')
  }

  return (
    <>
      <SettingsPage title="Security" description="Protect the admin and your customers’ data." onSave={async () => setNotice((await saveStored({ options })).error ? '' : 'Security settings saved.')} saved={notice}>
        <SettingsCard title="Sign-in">
          <div className="flex flex-col">
            {signInOptions.map((option) => (
              <ToggleRow key={option.id} title={option.name} description={option.detail} checked={options[option.id]} onChange={(on) => (!on && option.confirmOff ? setTurningOff(option) : setOption(option.id, on))} />
            ))}
          </div>
        </SettingsCard>
        <SettingsCard title="Recent activity">
          <div className={settingsTable.frame}>
            <div className={settingsTable.scroll}>
              <table className={`${settingsTable.table} min-w-[720px]`}>
                <colgroup>
                  <col />
                  <col className="w-[176px]" />
                  <col className="w-[316px]" />
                  <col className="w-[180px]" />
                </colgroup>
                <thead>
                  <tr className={settingsTable.headRow}>
                    <th scope="col" className={`${headCell} pl-5`}>
                      When
                    </th>
                    <th scope="col" className={headCell}>
                      Who
                    </th>
                    <th scope="col" className={headCell}>
                      What
                    </th>
                    <th scope="col" className={`${headCell} pr-5`}>
                      Where
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {recentActivity.map((entry) => (
                    <tr key={`${entry.when}-${entry.what}`} className={settingsTable.row}>
                      <td className={`${cell} truncate pl-5 font-semibold`}>{entry.when}</td>
                      <td className={`${cell} truncate ${entry.alert ? 'text-[#b42318]' : ''}`}>{entry.who}</td>
                      <td className={`${cell} truncate ${entry.alert ? 'text-[#b42318]' : ''}`}>{entry.what}</td>
                      <td className={`${cell} truncate pr-5`}>{entry.where}</td>
                    </tr>
                  ))}
                  {recentActivity.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-5 py-8 text-center text-[13px] text-[#6b6b6b]">
                        Sign-ins and changes aren’t recorded here yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </SettingsCard>
        <SettingsCard title="Data">
          <div className="flex flex-wrap gap-2.5">
            <Button variant="secondary" icon={downloadIcon} onClick={() => downloadCsv('home-and-co-store-data.csv', storeDataRows(orders, stores))}>
              Download all store data
            </Button>
            <Button variant="secondary" icon={checkIcon} onClick={() => setBackupDraft(backups)}>
              Backups: {backups.every}, kept {backups.keep}
            </Button>
          </div>
        </SettingsCard>
      </SettingsPage>
      {turningOff && (
        <Modal title={`Turn off “${turningOff.name}”?`} subtitle={turningOff.confirmOff} onClose={() => setTurningOff(null)}>
          <ModalActions>
            <Button variant="secondary" onClick={() => setTurningOff(null)}>
              Keep it on
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                setOption(turningOff.id, false)
                setTurningOff(null)
              }}
            >
              Turn off
            </Button>
          </ModalActions>
        </Modal>
      )}
      {backupDraft && (
        <Modal title="Backups" subtitle="Copies of your orders, customers and products, kept off this server." onClose={() => setBackupDraft(null)}>
          <form
            noValidate
            className="flex flex-col gap-5"
            onSubmit={(event) => {
              event.preventDefault()
              setBackups(backupDraft)
              saveStored({ backups: backupDraft }).then(({ error }) => setNotice(error ? '' : `Backup preference saved: ${backupDraft.every}, kept ${backupDraft.keep}.`))
              setBackupDraft(null)
            }}
          >
            <div className="flex flex-col gap-4 sm:flex-row">
              <SelectField label="Back up" className="flex-1" value={backupDraft.every} onChange={(every) => setBackupDraft({ ...backupDraft, every })} options={backupChoices.every.map((value) => ({ value, label: value[0].toUpperCase() + value.slice(1) }))} />
              <SelectField label="Keep for" className="flex-1" value={backupDraft.keep} onChange={(keep) => setBackupDraft({ ...backupDraft, keep })} options={backupChoices.keep} />
            </div>
            <ModalActions>
              <Button variant="secondary" onClick={() => setBackupDraft(null)}>
                Cancel
              </Button>
              <Button type="submit">Save</Button>
            </ModalActions>
          </form>
        </Modal>
      )}
    </>
  )
}

export default SecuritySettings

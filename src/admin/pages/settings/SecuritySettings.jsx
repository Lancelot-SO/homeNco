import { useEffect, useState } from 'react'
import downloadIcon from '../../assets/settings/download-16.svg'
import Button from '../../components/Button'
import Modal, { ModalActions } from '../../components/Modal'
import SettingsCard from '../../components/settings/SettingsCard'
import SettingsPage from '../../components/settings/SettingsPage'
import ToggleRow from '../../components/settings/ToggleRow'
import { settingsTable } from '../../components/settings/table'
import { downloadCsv } from '../../data/csv'
import { ordersCsvRows } from '../../data/orders'
import { recentActivity, signInOptions } from '../../data/settings'
import { useSetting, useSettings } from '../../data/settingsStore'
import { useOrders } from '../../session/orders'
import { removeApp, twoStepState } from '../../session/twoStep'
import TwoStepSetup from '../../components/TwoStepSetup'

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
  const [options, setOptions] = useState(() => ({ ...Object.fromEntries(signInOptions.map((option) => [option.id, option.on])), ...stored.options, ...Object.fromEntries(signInOptions.filter((option) => option.later).map((option) => [option.id, false])) }))
  // The protection about to be switched off, while the admin is asked.
  const [turningOff, setTurningOff] = useState(null)
  const [notice, setNotice] = useState('')
  // This staff member's own authenticator app: null while it is being checked.
  const [mine, setMine] = useState(null)
  const [settingUp, setSettingUp] = useState(false)
  const [problem, setProblem] = useState('')
  useEffect(() => {
    twoStepState().then(setMine, () => setMine({ factorId: null }))
  }, [])

  const turnOffMine = async () => {
    const failed = await removeApp(mine.factorId)
    if (failed) return setProblem(failed)
    // Without an app of their own, this person can no longer require it of the team.
    if (options['two-step']) await saveStored({ options: { ...options, 'two-step': false } })
    window.location.reload()
  }

  const setOption = (id, on) => {
    // Whoever requires two-step of the team must have it themselves, so they cannot lock everyone out.
    if (id === 'two-step' && on && !mine?.factorId) return setProblem('Set up two-step verification on your own account first, below.')
    setProblem('')
    setOptions((current) => ({ ...current, [id]: on }))
    setNotice('')
  }

  return (
    <>
      <SettingsPage title="Security" description="Protect the admin and your customers’ data." onSave={async () => setNotice((await saveStored({ options })).error ? '' : 'Security settings saved.')} saved={notice}>
        <SettingsCard title="Sign-in">
          <div className="flex flex-col">
            {signInOptions.map((option) =>
              option.later ? (
                <div key={option.id} className="flex items-center gap-4 border-t border-line py-[14px]">
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="text-[14px] font-semibold text-[#6b6b6b]">{option.name}</span>
                    <span className="text-[12px] text-[#6b6b6b]">{option.detail}</span>
                  </div>
                </div>
              ) : (
                <ToggleRow key={option.id} title={option.name} description={option.detail} checked={options[option.id]} onChange={(on) => (!on && option.confirmOff ? setTurningOff(option) : setOption(option.id, on))} />
              ),
            )}
          </div>
        </SettingsCard>
        <SettingsCard
          title="Your two-step verification"
          description={mine?.factorId ? 'On. The admin asks for a code from your authenticator app each time you sign in.' : 'Off. Add an authenticator app so your password alone is not enough to open the admin.'}
          action={
            mine &&
            !settingUp &&
            (mine.factorId ? (
              <Button variant="secondary" onClick={turnOffMine}>
                Turn off
              </Button>
            ) : (
              <Button variant="secondary" onClick={() => setSettingUp(true)}>
                Set up
              </Button>
            ))
          }
        >
          {problem && (
            <p role="alert" className="text-[13px] font-medium text-[#b42318]">
              {problem}
            </p>
          )}
          {settingUp && <TwoStepSetup onDone={() => window.location.reload()} />}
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
          </div>
          <p className="text-[12px] text-[#6b6b6b]">There are no automatic backups yet: the database’s current plan does not include them. Download the store data regularly until they are set up.</p>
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
    </>
  )
}

export default SecuritySettings

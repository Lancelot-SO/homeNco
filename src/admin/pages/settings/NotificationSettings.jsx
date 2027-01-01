import { useState } from 'react'
import SettingsCard from '../../components/settings/SettingsCard'
import SettingsPage from '../../components/settings/SettingsPage'
import ToggleRow from '../../components/settings/ToggleRow'
import { notificationGroups } from '../../data/settings'
import { useSetting } from '../../data/settingsStore'

function NotificationSettings() {
  const [stored, saveStored] = useSetting('notifications')
  const [on, setOn] = useState(() => ({ ...Object.fromEntries(notificationGroups.flatMap((group) => group.items.map((item) => [item.id, item.on]))), ...stored.on }))
  const [saved, setSaved] = useState(false)

  return (
    <SettingsPage title="Notifications" description="What you and your customers get told, and where." onSave={async () => setSaved(!(await saveStored({ on })).error)} saved={saved && 'Notification settings saved.'}>
      <p className="rounded-[12px] bg-[#f5f5f5] p-[14px] text-[13px] font-medium text-[#4a4a4a]">
        Only the alerts inside this admin (the bell) work today. WhatsApp and email messages are not sent yet; your choices here are saved and take effect once messaging is connected.
      </p>
      {notificationGroups.map((group) => (
        <SettingsCard key={group.title} title={group.title}>
          <div className="flex flex-col">
            {group.items.map((item) => (
              <ToggleRow
                key={item.id}
                title={item.name}
                description={item.detail}
                checked={on[item.id]}
                onChange={(value) => {
                  setOn({ ...on, [item.id]: value })
                  setSaved(false)
                }}
              />
            ))}
          </div>
        </SettingsCard>
      ))}
    </SettingsPage>
  )
}

export default NotificationSettings

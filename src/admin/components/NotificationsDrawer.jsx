import { useState } from 'react'
import { Link } from 'react-router'
import unreadDot from '../assets/icons/dot-unread-8.svg'
import settingsIcon from '../assets/icons/settings-16.svg'
import { notificationFilters, notifications, notificationsSummary } from '../data/notifications'
import { useAdmin } from '../session/admin'
import Button from './Button'
import Chip from './Chip'
import Drawer from './Drawer'
import { ModalActions } from './Modal'
import { focusRing } from './styles'

// Notifications, opened from the bell in the top bar.
function NotificationsDrawer({ onClose }) {
  const { readNotifications, markNotificationsRead } = useAdmin()
  const [filter, setFilter] = useState('all')

  const isUnread = (item) => item.unread && !readNotifications.includes(item.id)
  const shown = notifications.filter((item) => filter === 'all' || item.kind === filter)
  const anyUnread = notifications.some(isUnread)

  return (
    <Drawer title="Notifications" subtitle={anyUnread ? notificationsSummary : 'You’re all caught up'} onClose={onClose}>
      <div role="group" aria-label="Filter notifications" className="flex flex-wrap gap-1.5">
        {notificationFilters.map((option) => (
          <Chip key={option.id} selected={option.id === filter} onClick={() => setFilter(option.id)}>
            {option.label}
          </Chip>
        ))}
      </div>
      <ul className="flex flex-col">
        {shown.map((item) => {
          const unread = isUnread(item)
          return (
            <li key={item.id} className="border-b border-line">
              <Link
                to={item.to}
                onClick={() => {
                  markNotificationsRead([item.id])
                  onClose()
                }}
                className={`flex items-start gap-3 py-[14px] ${focusRing}`}
              >
                <span className="flex shrink-0 rounded-[10px] bg-[#f5f5f5] p-2">
                  <img src={item.icon} alt="" />
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-[3px]">
                  <span className={`text-[14px] text-[#111] ${unread ? 'font-semibold' : 'font-medium'}`}>{item.title}</span>
                  <span className="text-[13px] text-[#4a4a4a]">{item.body}</span>
                  <span className="text-[12px] text-[#6b6b6b]">{item.time}</span>
                </span>
                {unread && (
                  <>
                    <img src={unreadDot} alt="" className="shrink-0" />
                    <span className="sr-only">Unread</span>
                  </>
                )}
              </Link>
            </li>
          )
        })}
        {shown.length === 0 && <li className="py-[14px] text-[13px] text-[#6b6b6b]">Nothing here yet.</li>}
      </ul>
      <ModalActions>
        <Button variant="secondary" disabled={!anyUnread} onClick={() => markNotificationsRead(notifications.map((item) => item.id))}>
          Mark all as read
        </Button>
        <Button variant="secondary" icon={settingsIcon} to="/admin/settings/notifications" onClick={onClose}>
          Notification settings
        </Button>
      </ModalActions>
    </Drawer>
  )
}

export default NotificationsDrawer

import { useState } from 'react'
import { Link } from 'react-router'
import checkIcon from '../../assets/settings/check-green-16.svg'
import plusIcon from '../../assets/settings/plus-white-16.svg'
import Button from '../../components/Button'
import Modal, { ModalActions } from '../../components/Modal'
import StatusPill from '../../components/StatusPill'
import { card, textLink } from '../../components/styles'
import SettingsCard from '../../components/settings/SettingsCard'
import SettingsPage from '../../components/settings/SettingsPage'
import StaffModal from '../../components/settings/StaffModal'
import { settingsTable } from '../../components/settings/table'
import { permissionRoles, permissions, roleTones, seedStaff, storeLabel } from '../../data/settingsStaff'
import { invite } from '../../data/staff'
import { useAdmin } from '../../session/admin'

const { headCell, cell } = settingsTable

function StaffSettings() {
  const { user } = useAdmin()
  const [staff, setStaff] = useState(seedStaff)
  // 'invite', or the member being edited / about to be removed.
  const [dialog, setDialog] = useState(null)
  const [removing, setRemoving] = useState(null)
  const [notice, setNotice] = useState('')

  const sendInvite = (entry) => {
    setStaff([...staff, { ...entry, id: `invite-${staff.length + 1}-${entry.name}`, lastActive: '', invited: true }])
    setNotice(`Invite sent to ${entry.contact}.`)
    setDialog(null)
  }

  const saveMember = (entry) => {
    setStaff(staff.map((member) => (member.id === dialog.id ? { ...member, ...entry } : member)))
    setNotice(`${entry.name} updated.`)
    setDialog(null)
  }

  const remove = () => {
    setStaff(staff.filter((member) => member.id !== removing.id))
    setNotice(`${removing.name} removed. They can no longer sign in.`)
    setRemoving(null)
  }

  const rows = [{ id: 'owner', name: user.name, contact: user.email, role: 'Owner', stores: 'all', lastActive: 'Now', owner: true }, ...staff]

  return (
    <>
      <SettingsPage
        title="Staff & roles"
        description="Give your team access without sharing your password."
        saved={notice}
        actions={
          <Button icon={plusIcon} onClick={() => setDialog('invite')}>
            Invite staff
          </Button>
        }
      >
        <div className={`${card} overflow-hidden`}>
          <div className={settingsTable.scroll}>
            <table className={`${settingsTable.table} min-w-[760px]`}>
              <colgroup>
                <col />
                <col className="w-[166px]" />
                <col className="w-[186px]" />
                <col className="w-[146px]" />
                <col className="w-[110px]" />
              </colgroup>
              <thead>
                <tr className={settingsTable.headRow}>
                  <th scope="col" className={`${headCell} pl-5`}>
                    Name
                  </th>
                  <th scope="col" className={headCell}>
                    Role
                  </th>
                  <th scope="col" className={headCell}>
                    Stores
                  </th>
                  <th scope="col" className={headCell}>
                    Last active
                  </th>
                  <th scope="col" className={`${headCell} pr-5`}>
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((member) => (
                  <tr key={member.id} className={settingsTable.row}>
                    <td className={`${cell} pl-5`}>
                      <div className="flex flex-col items-start gap-0.5">
                        {/* The one seeded invite is the one the accept-invite screen shows, so its name opens that screen. */}
                        {member.invited && member.contact === invite.email ? (
                          <Link to="/admin/invite" className={`${textLink} max-w-full truncate`}>
                            {member.name}
                          </Link>
                        ) : (
                          <span className="max-w-full truncate font-semibold">{member.name}</span>
                        )}
                        <span className="max-w-full truncate text-[12px] text-[#6b6b6b]">{member.contact || member.role}</span>
                      </div>
                    </td>
                    <td className={cell}>{member.invited ? <StatusPill tone="warning">Invited</StatusPill> : <StatusPill tone={roleTones[member.role]}>{member.role}</StatusPill>}</td>
                    <td className={`${cell} truncate`}>{storeLabel(member.stores)}</td>
                    <td className={cell}>{member.lastActive || '—'}</td>
                    <td className={`${cell} pr-5`}>
                      {member.invited ? (
                        <Button variant="secondary" size="xs" className="text-[13px]" aria-label={`Resend invite to ${member.name}`} onClick={() => setNotice(`Invite resent to ${member.contact}.`)}>
                          Resend
                        </Button>
                      ) : (
                        !member.owner && (
                          <Button variant="secondary" size="xs" className="text-[13px]" aria-label={`Edit ${member.name}`} onClick={() => setDialog(member)}>
                            Edit
                          </Button>
                        )
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <SettingsCard title="What each role can do">
          <div className={settingsTable.frame}>
            <div className={settingsTable.scroll}>
              <table className={`${settingsTable.table} min-w-[640px]`}>
                <colgroup>
                  <col />
                  {permissionRoles.map((role) => (
                    <col key={role} className="w-[106px]" />
                  ))}
                </colgroup>
                <thead>
                  <tr className={settingsTable.headRow}>
                    <th scope="col" className={`${headCell} pl-5`}>
                      Permission
                    </th>
                    {permissionRoles.map((role) => (
                      <th key={role} scope="col" className={headCell}>
                        {role}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {permissions.map((permission) => (
                    <tr key={permission.name} className={settingsTable.row}>
                      <th scope="row" className={`${cell} pl-5 text-left font-semibold`}>
                        {permission.name}
                      </th>
                      {permissionRoles.map((role) => {
                        const value = permission[role]
                        return (
                          <td key={role} className={cell}>
                            {value === true ? <img src={checkIcon} alt="Yes" /> : value || <span className="text-[#6b6b6b]" aria-label="No">—</span>}
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </SettingsCard>
      </SettingsPage>
      {dialog === 'invite' && <StaffModal onSave={sendInvite} onClose={() => setDialog(null)} />}
      {dialog && dialog !== 'invite' && (
        <StaffModal
          member={dialog}
          onSave={saveMember}
          onRemove={() => {
            setRemoving(dialog)
            setDialog(null)
          }}
          onClose={() => setDialog(null)}
        />
      )}
      {removing && (
        <Modal title={`Remove ${removing.name}?`} subtitle="They are signed out everywhere and lose access to every store. Orders they handled keep their name." onClose={() => setRemoving(null)}>
          <ModalActions>
            <Button variant="secondary" onClick={() => setRemoving(null)}>
              Keep
            </Button>
            <Button variant="danger" onClick={remove}>
              Remove from team
            </Button>
          </ModalActions>
        </Modal>
      )}
    </>
  )
}

export default StaffSettings

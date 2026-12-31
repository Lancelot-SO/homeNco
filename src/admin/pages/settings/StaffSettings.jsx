import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../../../shared/lib/supabase'
import checkIcon from '../../assets/settings/check-green-16.svg'
import plusIcon from '../../assets/settings/plus-white-16.svg'
import Button from '../../components/Button'
import Modal, { ModalActions } from '../../components/Modal'
import StatusPill from '../../components/StatusPill'
import { card } from '../../components/styles'
import SettingsCard from '../../components/settings/SettingsCard'
import SettingsPage from '../../components/settings/SettingsPage'
import StaffModal from '../../components/settings/StaffModal'
import { settingsTable } from '../../components/settings/table'
import { permissionRoles, permissions, roleAccess, roleTones, storeIdsOf, storeLabel, toInvite, toMember } from '../../data/settingsStaff'
import { useAdmin } from '../../session/admin'

const { headCell, cell } = settingsTable

function StaffSettings() {
  const { user } = useAdmin()
  // The team and the invites still waiting, from the database. Only an owner may change them.
  const [team, setTeam] = useState({ loaded: false, members: [], invites: [], error: '' })
  const canManage = user.roleKey === 'owner'
  const inviteLink = `${window.location.origin}/admin/invite`

  const load = useCallback(async () => {
    const [members, invites] = await Promise.all([
      supabase.from('staff').select('*').eq('is_active', true).order('created_at'),
      supabase.from('staff_invites').select('*').is('accepted_at', null).order('created_at'),
    ])
    const failed = members.error ?? invites.error
    if (failed) console.error('Could not load the team', failed)
    setTeam({ loaded: true, members: (members.data ?? []).map(toMember), invites: (invites.data ?? []).map(toInvite), error: failed ? 'We couldn’t load the team. Reload the page to try again.' : '' })
  }, [])
  useEffect(() => {
    let active = true
    Promise.resolve().then(() => active && load())
    return () => {
      active = false
    }
  }, [load])

  // 'invite', or the member being edited / about to be removed.
  const [dialog, setDialog] = useState(null)
  const [removing, setRemoving] = useState(null)
  const [notice, setNotice] = useState('')

  // These hand back a message when something goes wrong (the dialog shows it) and nothing when it worked.
  // No email is sent yet: the owner passes the link on themselves.
  const sendInvite = async (entry) => {
    const { error } = await supabase.from('staff_invites').insert({ email: entry.contact.toLowerCase(), full_name: entry.name, role: roleAccess[entry.role], job_title: entry.role, store_ids: storeIdsOf(entry.stores), invited_by: user.id })
    if (error) return error.code === '23505' ? 'That email address already has an open invite' : 'We couldn’t save the invite. Try again'
    await load()
    setNotice(`${entry.name} is invited. Ask them to open ${inviteLink} and create their account with ${entry.contact}. We don’t email the link yet.`)
    setDialog(null)
    return ''
  }

  const renewInvite = async (member) => {
    const { error } = await supabase.from('staff_invites').update({ created_at: new Date().toISOString() }).eq('id', member.id)
    if (error) setNotice('We couldn’t renew that invite. Try again.')
    else {
      await load()
      setNotice(`Invite for ${member.contact} renewed for 7 more days. They join at ${inviteLink}.`)
    }
  }

  const saveMember = async (entry) => {
    const { error } = await supabase.from('staff').update({ full_name: entry.name, role: roleAccess[entry.role], job_title: entry.role, store_ids: storeIdsOf(entry.stores) }).eq('user_id', dialog.id)
    if (error) return 'We couldn’t save those changes. Try again'
    await load()
    setNotice(`${entry.name} updated.`)
    setDialog(null)
    return ''
  }

  const remove = async () => {
    const { error } = await supabase.from('staff').delete().eq('user_id', removing.id)
    setNotice(error ? `We couldn’t remove ${removing.name}. Try again.` : `${removing.name} removed. They can no longer use the admin.`)
    setRemoving(null)
    if (!error) await load()
  }

  const rows = [...team.members.map((member) => (member.id === user.id ? { ...member, lastActive: 'Now' } : member)), ...team.invites]

  return (
    <>
      <SettingsPage
        title="Staff & roles"
        description="Give your team access without sharing your password."
        saved={notice || team.error}
        actions={
          canManage && (
            <Button icon={plusIcon} onClick={() => setDialog('invite')}>
              Invite staff
            </Button>
          )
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
                        <span className="max-w-full truncate font-semibold">{member.name}</span>
                        <span className="max-w-full truncate text-[12px] text-[#6b6b6b]">{member.contact || member.role}</span>
                      </div>
                    </td>
                    <td className={cell}>{member.invited ? <StatusPill tone="warning">{member.expired ? 'Invite expired' : `Invited · ${member.role}`}</StatusPill> : <StatusPill tone={roleTones[member.role]}>{member.role}</StatusPill>}</td>
                    <td className={`${cell} truncate`}>{storeLabel(member.stores)}</td>
                    <td className={cell}>{member.lastActive || '—'}</td>
                    <td className={`${cell} pr-5`}>
                      {!canManage ? null : member.invited ? (
                        <Button variant="secondary" size="xs" className="text-[13px]" aria-label={`Renew invite for ${member.name}`} onClick={() => renewInvite(member)}>
                          Renew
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
        <Modal title={`Remove ${removing.name}?`} subtitle="They lose access to the admin for every store. Orders they handled keep their name." onClose={() => setRemoving(null)}>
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

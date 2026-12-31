import { useEffect, useId, useRef, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router'
import chevronRight from '../assets/icons/settings-chevron-right-21.svg'
import { useAccount } from '../account/account'
import AccountShell from '../components/AccountShell'
import DeleteAccountDialog from '../components/DeleteAccountDialog'
import Dialog from '../components/Dialog'
import { secondaryButton, textButton } from '../components/overlayStyles'
import { SettingsToast, SettingsToggle } from '../components/SettingsField'
import SettingsPasswordForm from '../components/SettingsPasswordForm'
import SettingsProfileForm from '../components/SettingsProfileForm'
import { findRegion, readStored, storageKeys } from '../data/overlays'
import { notificationOptions, notificationValues, passwordAge, previewNote, usdEstimates } from '../data/settings'
import Icon from '../../../shared/components/Icon'

const card = 'lg:rounded-[14px] lg:border lg:border-line lg:p-7'
const heading = 'text-[13px] leading-[1.5] font-semibold text-[#6b6b6b] lg:text-[18px] lg:text-[#111]'
// Rows are underlined on mobile and overlined inside the desktop cards.
const row = 'flex items-center gap-3 border-b border-line py-[14px] lg:gap-4 lg:border-t lg:border-b-0 lg:py-4'
const rowTitle = 'text-[15px] leading-[1.5] font-medium text-[#111]'
const rowNote = 'text-[12px] leading-[1.5] text-[#6b6b6b] lg:text-[13px]'
const rowAction = `${textButton} shrink-0 text-[#111]`

const editTitles = { name: 'Your name', email: 'Email address', phone: 'Phone / WhatsApp', password: 'Change password' }

// A labelled on/off row; the shorter mobile copy swaps in below `lg`.
function ToggleRow({ option, checked, onChange, className = '' }) {
  const id = useId()
  return (
    <div className={`${row} ${className}`}>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p id={`${id}-label`} className={rowTitle}>
          {option.mobileLabel ? (
            <>
              <span className="lg:hidden">{option.mobileLabel}</span>
              <span className="hidden lg:inline">{option.label}</span>
            </>
          ) : (
            option.label
          )}
        </p>
        <p id={`${id}-note`} className={rowNote}>
          {option.mobileNote ? (
            <>
              <span className="lg:hidden">{option.mobileNote}</span>
              <span className="hidden lg:inline">{option.note}</span>
            </>
          ) : (
            option.note
          )}
        </p>
      </div>
      <SettingsToggle checked={checked} onChange={onChange} labelledBy={`${id}-label`} describedBy={`${id}-note`} />
    </div>
  )
}

// A desktop "Sign-in & security" row: title, detail and a text action.
function SecurityRow({ title, detail, action, onAction, note }) {
  return (
    <div className={row}>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className={rowTitle}>{title}</p>
        <p className={`${rowNote} break-words`}>{detail}</p>
        {note && (
          <p role="status" className="text-[12px] leading-[1.5] text-[#6b6b6b] italic">
            {note}
          </p>
        )}
      </div>
      <button type="button" onClick={onAction} className={rowAction}>
        {action}
      </button>
    </div>
  )
}

// A mobile "Profile" row: small label, value and a chevron; the whole row opens its edit sheet.
function ProfileRow({ label, value, onClick }) {
  return (
    <button type="button" onClick={onClick} className={`${row} w-full text-left focus-visible:outline-2 focus-visible:outline-brand`}>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5 leading-[1.5]">
        <span className="text-[12px] text-[#6b6b6b]">{label}</span>
        <span className="truncate text-[15px] font-medium text-[#111]">{value}</span>
      </span>
      <Icon src={chevronRight} />
    </button>
  )
}

function AccountSettings() {
  const { user, settings, updateSettings, signOut } = useAccount()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  const [editing, setEditing] = useState(null) // 'name' | 'email' | 'phone' | 'password'
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [googleNote, setGoogleNote] = useState(false)
  const [notice, setNotice] = useState(null)
  const [regionCode, setRegionCode] = useState(() => readStored(storageKeys.region))
  const editTitleId = useId()

  const deleting = deleteOpen || searchParams.get('delete') === '1'
  const regionOpen = searchParams.get('show') === 'region'

  useEffect(() => {
    if (!notice) return undefined
    const timer = window.setTimeout(() => setNotice(null), 2500)
    return () => window.clearTimeout(timer)
  }, [notice])

  // The region dialog belongs to the store layout, which opens it for `?show=region`.
  // Once it has opened, the parameter is dropped so a reload doesn't bring the dialog back.
  useEffect(() => {
    if (regionOpen) navigate(pathname, { replace: true })
  }, [regionOpen, navigate, pathname])

  // The layout keeps the chosen region; pick it up when focus returns to the page after the dialog closes.
  useEffect(() => {
    const onFocus = (event) => {
      if (!event.target.closest?.('[role="dialog"]')) setRegionCode(readStored(storageKeys.region))
    }
    document.addEventListener('focusin', onFocus)
    return () => document.removeEventListener('focusin', onFocus)
  }, [])

  // Signing out happens once the page has been left, so the account gate doesn't redirect to sign-in first.
  const leaving = useRef(false)
  useEffect(
    () => () => {
      if (leaving.current) signOut()
    },
    [signOut],
  )

  if (!user) return null

  const region = findRegion(regionCode)
  const notifications = notificationValues(settings)
  const saved = (message = 'Saved') => setNotice({ message })

  const setNotification = (id, value) => {
    updateSettings({ notifications: { ...notifications, [id]: value } })
    saved()
  }

  const closeEdit = () => setEditing(null)
  const onEdited = (message) => {
    if (editing === 'password') {
      updateSettings({ passwordChangedAt: new Date().toISOString() })
      saved('Password updated')
    } else {
      saved(message)
    }
    closeEdit()
  }

  const openRegion = () => {
    setRegionCode(readStored(storageKeys.region))
    navigate(`${pathname}?show=region`, { replace: true })
  }

  const closeDelete = () => {
    setDeleteOpen(false)
    if (searchParams.has('delete')) {
      setSearchParams(
        (current) => {
          current.delete('delete')
          return current
        },
        { replace: true },
      )
    }
  }

  const onSignOut = () => {
    leaving.current = true
    navigate('/')
  }

  const changed = passwordAge(settings)

  return (
    <AccountShell active="settings" title="Settings">
      <div className="flex flex-col gap-[18px] lg:gap-7">
        <div className="flex flex-col gap-[18px] lg:grid lg:grid-cols-2 lg:items-start lg:gap-6">
          <div className="flex min-w-0 flex-col gap-[18px] lg:gap-6">
            <section aria-labelledby="settings-profile" className="lg:hidden">
              <h2 id="settings-profile" className={heading}>
                Profile
              </h2>
              <ProfileRow label="Name" value={user.name} onClick={() => setEditing('name')} />
              <ProfileRow label="Email" value={user.email} onClick={() => setEditing('email')} />
              <ProfileRow label="Phone / WhatsApp" value={user.phone} onClick={() => setEditing('phone')} />
              <ProfileRow label="Password" value={`Changed ${changed}`} onClick={() => setEditing('password')} />
            </section>

            <section aria-labelledby="settings-personal" className={`hidden lg:flex lg:flex-col lg:gap-[14px] ${card}`}>
              <h2 id="settings-personal" className={heading}>
                Personal details
              </h2>
              {/* Remounts with fresh values when the profile is changed elsewhere (e.g. "Change number"). */}
              <SettingsProfileForm key={[user.name, user.email, user.phone, user.birthday].join('|')} onSaved={(message) => saved(message)} />
            </section>

            <section aria-labelledby="settings-security" className={`hidden lg:block ${card}`}>
              <h2 id="settings-security" className={heading}>
                Sign-in &amp; security
              </h2>
              <SecurityRow title="Password" detail={`Last changed ${changed}`} action="Change" onAction={() => setEditing('password')} />
              <SecurityRow
                title="Google"
                detail={`Connected as ${user.email}`}
                action="Disconnect"
                onAction={() => setGoogleNote(true)}
                note={googleNote ? previewNote : null}
              />
              <SecurityRow title="WhatsApp sign-in codes" detail={`Sent to ${user.phone}`} action="Change number" onAction={() => setEditing('phone')} />
            </section>
          </div>

          <div className="flex min-w-0 flex-col gap-[18px] lg:gap-6">
            <section aria-labelledby="settings-notifications" className={card}>
              <h2 id="settings-notifications" className={heading}>
                Notifications
              </h2>
              <p className="hidden text-[14px] leading-[1.5] text-[#6b6b6b] lg:block">Choose how we keep you posted.</p>
              {notificationOptions.map((option) => (
                <ToggleRow
                  key={option.id}
                  option={option}
                  checked={notifications[option.id]}
                  onChange={(value) => setNotification(option.id, value)}
                  className={option.desktopOnly ? 'hidden lg:flex' : ''}
                />
              ))}
            </section>

            <section aria-labelledby="settings-region" className={card}>
              <h2 id="settings-region" className={heading}>
                Region &amp; currency
              </h2>
              <div className={`${row} relative lg:border-t-0`}>
                <div className="flex min-w-0 flex-1 flex-col gap-0.5 leading-[1.5]">
                  <p className="text-[12px] text-[#6b6b6b] lg:text-[15px] lg:font-medium lg:text-[#111]">Shopping from</p>
                  <p className="text-[15px] font-medium text-[#111] lg:text-[13px] lg:font-normal lg:text-[#6b6b6b]">
                    {region.name} · <span className="hidden lg:inline">prices in </span>
                    {region.currency} {region.symbol}
                  </p>
                </div>
                {/* One button: a chevron with the whole row as its target on mobile, the word "Change" on desktop. */}
                <button type="button" onClick={openRegion} aria-label="Change region and currency" className={`${rowAction} after:absolute after:inset-0 lg:after:hidden`}>
                  <Icon src={chevronRight} className="lg:hidden" />
                  <span className="hidden lg:inline">Change</span>
                </button>
              </div>
              <ToggleRow
                option={usdEstimates}
                checked={Boolean(settings?.usdEstimates)}
                onChange={(value) => {
                  updateSettings({ usdEstimates: value })
                  saved()
                }}
              />
            </section>
          </div>
        </div>

        <button type="button" onClick={onSignOut} className={`${secondaryButton} w-full lg:hidden`}>
          Sign out
        </button>
        <button type="button" onClick={() => setDeleteOpen(true)} className={`${textButton} self-start text-sale`}>
          Delete my account
        </button>
      </div>

      {editing && (
        <Dialog onClose={closeEdit} labelledBy={editTitleId} className="rounded-t-[20px] lg:w-[480px]">
          <div className="flex flex-col gap-[14px] px-5 pt-5 pb-7 lg:gap-4 lg:p-8">
            <h2 id={editTitleId} className="text-[22px] leading-[1.5] font-semibold text-[#111] lg:text-[24px]">
              {editTitles[editing]}
            </h2>
            {editing === 'password' ? (
              <SettingsPasswordForm onSaved={onEdited} onCancel={closeEdit} />
            ) : (
              <SettingsProfileForm fields={[editing]} onSaved={onEdited} onCancel={closeEdit} />
            )}
          </div>
        </Dialog>
      )}
      {deleting && <DeleteAccountDialog onClose={closeDelete} />}
      <SettingsToast message={notice?.message} />
    </AccountShell>
  )
}

export default AccountSettings

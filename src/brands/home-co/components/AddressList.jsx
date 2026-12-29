import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { useAccount } from '../account/account'
import { addressCopy, addressLine } from '../data/addresses'
import { wideSecondaryButton } from './orderHistoryStyles'

const focus = 'rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'
const action = `text-[13px] leading-[1.5] font-semibold hover:underline lg:text-[14px] ${focus}`

// The inline "are you sure" step that replaces a card's actions.
function RemoveConfirm({ label, onConfirm, onCancel }) {
  const cancelRef = useRef(null)
  useEffect(() => cancelRef.current?.focus(), [])

  return (
    <div role="group" aria-label={`Remove ${label}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1.5">
      <p className="text-[13px] leading-[1.5] text-[#4a4a4a] lg:text-[14px]">Remove this address?</p>
      <button type="button" onClick={onConfirm} className={`${action} text-sale`}>
        Yes, remove
      </button>
      <button ref={cancelRef} type="button" onClick={onCancel} className={`${action} text-[#111]`}>
        Keep
      </button>
    </div>
  )
}

function AddressCard({ address, confirming, onAskRemove, onCancelRemove, onRemove, onSetDefault }) {
  const editTo = `/account/addresses/${address.id}/edit`

  return (
    <li className={`flex flex-col items-start gap-1.5 rounded-[14px] bg-white p-4 lg:w-[424px] lg:gap-2.5 lg:p-6 ${address.isDefault ? 'border-[1.5px] border-[#111]' : 'border border-line'}`}>
      <div className="flex w-full items-center gap-2">
        <h2 className="min-w-0 truncate text-[16px] leading-[1.5] font-semibold text-[#111] lg:text-[17px]">{address.label}</h2>
        {address.isDefault && (
          <span className="shrink-0 rounded-[6px] bg-[#f5f5f5] px-2 py-[3px] text-[11px] leading-[1.5] font-bold text-[#111] lg:rounded-[10px] lg:px-2.5 lg:py-[5px] lg:text-[12px] lg:font-semibold">Default</span>
        )}
        <Link to={editTo} aria-label={`Edit ${address.label} address`} className={`${action} ml-auto shrink-0 text-[#111] lg:hidden`}>
          Edit
        </Link>
      </div>
      <p className="text-[13px] leading-[1.5] font-medium text-[#111] lg:text-[14px]">
        {address.name} · {address.phone}
      </p>
      <p className="text-[13px] leading-[1.5] break-words text-[#4a4a4a] lg:text-[14px]">{addressLine(address)}</p>
      {address.gps && (
        <p className="text-[12px] leading-[1.5] text-[#6b6b6b] lg:text-[13px]">
          <span className="hidden lg:inline">GhanaPost </span>GPS · {address.gps}
        </p>
      )}
      {confirming ? (
        <RemoveConfirm label={address.label} onConfirm={onRemove} onCancel={onCancelRemove} />
      ) : (
        <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1.5">
          <Link to={editTo} aria-label={`Edit ${address.label} address`} className={`${action} hidden text-[#111] lg:inline`}>
            Edit
          </Link>
          <button type="button" onClick={onAskRemove} aria-label={`Remove ${address.label} address`} className={`${action} text-[#6b6b6b]`}>
            Remove
          </button>
          {!address.isDefault && (
            <button type="button" onClick={onSetDefault} aria-label={`Set ${address.label} as default address`} className={`${action} text-[#111]`}>
              Set as default
            </button>
          )}
        </div>
      )}
    </li>
  )
}

// The saved address cards with their actions and the "add" tile.
function AddressList() {
  const { addresses, removeAddress, setDefaultAddress } = useAccount()
  const [confirmId, setConfirmId] = useState(null)

  return (
    <div className="flex flex-col gap-[18px]">
      {addresses.length === 0 && <p className="rounded-[14px] border border-line p-4 text-[14px] leading-[1.5] text-[#4a4a4a] lg:border-0 lg:p-0 lg:text-[15px]">{addressCopy.empty}</p>}
      <ul className="flex flex-col gap-[18px] lg:flex-row lg:flex-wrap lg:items-start lg:gap-6">
        {addresses.map((address) => (
          <AddressCard
            key={address.id}
            address={address}
            confirming={confirmId === address.id}
            onAskRemove={() => setConfirmId(address.id)}
            onCancelRemove={() => setConfirmId(null)}
            onRemove={() => {
              removeAddress(address.id)
              setConfirmId(null)
            }}
            onSetDefault={() => setDefaultAddress(address.id)}
          />
        ))}
        <li className="hidden basis-full lg:block">
          <Link
            to="/account/addresses/new"
            className="flex h-[214px] w-[424px] flex-col items-center justify-center gap-2 rounded-[14px] border-[1.5px] border-dashed border-[#ccc] p-6 text-center transition-colors hover:border-[#111] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            <span aria-hidden="true" className="text-[28px] leading-[1.1] tracking-[-0.02em] text-[#111]">
              +
            </span>
            <span className="text-[15px] leading-[1.5] font-semibold text-[#111]">{addressCopy.addTitle}</span>
            <span className="text-[13px] leading-[1.5] text-[#6b6b6b]">{addressCopy.addHint}</span>
          </Link>
        </li>
      </ul>
      <Link to="/account/addresses/new" className={`${wideSecondaryButton} lg:hidden`}>
        + {addressCopy.addTitle}
      </Link>
    </div>
  )
}

export default AddressList

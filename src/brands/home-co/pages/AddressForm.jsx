import { Link, useNavigate, useParams } from 'react-router'
import { useAccount } from '../account/account'
import AccountShell from '../components/AccountShell'
import AddressFormPanel from '../components/AddressFormPanel'
import AddressList from '../components/AddressList'
import { useIsDesktop } from '../components/addressViewport'
import Dialog from '../components/Dialog'
import { wideSecondaryButton } from '../components/orderHistoryStyles'
import { addressCopy } from '../data/addresses'

const listRoute = '/account/addresses'

// Add (/account/addresses/new) or edit (/account/addresses/:id/edit) an address.
// Desktop shows the form as a modal over the address list; mobile shows it as its own page.
function AddressForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const desktop = useIsDesktop()
  const { user, addresses, addAddress, updateAddress } = useAccount()
  const editing = id !== undefined
  const address = editing ? addresses.find((entry) => entry.id === id) : undefined
  const close = () => navigate(listRoute)

  if (editing && !address) {
    return (
      <AccountShell active="addresses" title="Addresses" backTo={listRoute}>
        <div className="flex flex-col items-start gap-4">
          <p className="text-[14px] leading-[1.5] text-[#4a4a4a] lg:text-[15px]">{addressCopy.notFound}</p>
          <Link to={listRoute} className={wideSecondaryButton}>
            Back to addresses
          </Link>
        </div>
      </AccountShell>
    )
  }

  const save = (next) => {
    if (editing) updateAddress(id, next)
    else addAddress(next)
    close()
  }

  const title = editing ? addressCopy.editTitle : addressCopy.addTitle
  const panel = (
    <AddressFormPanel
      key={id ?? 'new'}
      address={address}
      defaults={{ name: user?.name, phone: user?.phone, isDefault: addresses.length === 0 }}
      lockDefault={Boolean(address?.isDefault)}
      title={title}
      titleId="address-form-title"
      onSave={save}
      onCancel={close}
    />
  )

  if (desktop) {
    return (
      <AccountShell active="addresses" title="Addresses">
        <AddressList />
        <Dialog onClose={close} labelledBy="address-form-title" className="lg:w-[640px]">
          {panel}
        </Dialog>
      </AccountShell>
    )
  }

  return (
    <AccountShell active="addresses" title={title} mobileTitle={editing ? addressCopy.editTitle : addressCopy.mobileAddTitle} backTo={listRoute}>
      {panel}
    </AccountShell>
  )
}

export default AddressForm

import AccountShell from '../components/AccountShell'
import AddressList from '../components/AddressList'

function Addresses() {
  return (
    <AccountShell active="addresses" title="Addresses">
      <AddressList />
    </AccountShell>
  )
}

export default Addresses

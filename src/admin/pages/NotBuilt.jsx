import Button from '../components/Button'
import PageHeader from '../components/PageHeader'
import { card } from '../components/styles'

// Stands in for admin screens that are designed but not built yet, so every link in the admin lands somewhere.
function NotBuilt() {
  return (
    <>
      <PageHeader title="This screen is on its way">It is designed and next in line to be built.</PageHeader>
      <div className={`${card} flex flex-col items-start gap-4 p-6`}>
        <p className="text-[14px] text-[#4a4a4a]">Nothing here yet. The dashboard has today’s numbers in the meantime.</p>
        <Button to="/admin">Back to dashboard</Button>
      </div>
    </>
  )
}

export default NotBuilt

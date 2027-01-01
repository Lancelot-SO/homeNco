import arrowIcon from '../../assets/reports/arrow-up-right-16.svg'
import Button from '../../components/Button'
import PageHeader from '../../components/PageHeader'
import { card } from '../../components/styles'

// Visits, sources and the checkout funnel come from Google Analytics, which is not connected to the shop yet.
// Until it is, this screen says so instead of showing made-up figures.
function WebsiteTraffic() {
  return (
    <>
      <PageHeader
        title="Website traffic"
        actions={
          <Button variant="secondary" icon={arrowIcon} href="https://analytics.google.com/" target="_blank" rel="noreferrer">
            Open Google Analytics
            <span className="sr-only">(opens in a new tab)</span>
          </Button>
        }
      >
        Visits, where they came from and what they did.
      </PageHeader>
      <section aria-labelledby="traffic-empty" className={`${card} flex flex-col items-center gap-2 px-6 py-16 text-center`}>
        <h2 id="traffic-empty" className="text-[16px] font-semibold text-[#111]">
          Website traffic isn’t connected yet
        </h2>
        <p className="max-w-[460px] text-[14px] text-[#6b6b6b]">
          Visits, traffic sources and the checkout funnel will show here once Google Analytics is added to the shop. Sales, products and customers are already on the other reports.
        </p>
      </section>
    </>
  )
}

export default WebsiteTraffic

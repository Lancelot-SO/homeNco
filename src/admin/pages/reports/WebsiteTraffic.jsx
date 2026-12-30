import arrowIcon from '../../assets/reports/arrow-up-right-16.svg'
import Button from '../../components/Button'
import PageHeader from '../../components/PageHeader'
import ReportStats from '../../components/reports/ReportStats'
import ShareBar from '../../components/reports/ShareBar'
import { reportTable } from '../../components/reports/reportTable'
import { card } from '../../components/styles'
import { checkoutFunnel, count, trafficSources, trafficStats } from '../../data/reports'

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
        From Google Analytics. Visits, where they came from and what they did.
      </PageHeader>
      <ReportStats stats={trafficStats} />
      <div className="flex flex-col items-start gap-6 xl:flex-row">
        <section aria-labelledby="traffic-sources" className={`${card} flex w-full min-w-0 flex-1 flex-col gap-4 p-6`}>
          <h2 id="traffic-sources" className="text-[16px] font-semibold text-[#111]">
            Where visitors come from
          </h2>
          <div className="overflow-hidden rounded-[12px] border border-line">
            <div className="relative overflow-x-auto">
              <table className={`${reportTable.table} min-w-[520px]`}>
                <colgroup>
                  <col />
                  <col className="w-[106px]" />
                  <col className="w-[96px]" />
                  <col className="w-[160px]" />
                </colgroup>
                <thead>
                  <tr className={reportTable.headRow}>
                    <th scope="col" className={`${reportTable.headCell} pr-4 pl-5`}>Source</th>
                    <th scope="col" className={`${reportTable.headCell} pr-4 text-right`}>Visits</th>
                    <th scope="col" className={`${reportTable.headCell} pr-4 text-right`}>Orders</th>
                    <th scope="col" className={`${reportTable.headCell} pr-5`}>Share</th>
                  </tr>
                </thead>
                <tbody>
                  {trafficSources.map((row) => (
                    <tr key={row.source} className={reportTable.row}>
                      <th scope="row" className={`${reportTable.strong} pr-4 pl-5 text-left`}>
                        {row.source}
                      </th>
                      <td className={`${reportTable.cell} pr-4 text-right`}>{count(row.visits)}</td>
                      <td className={`${reportTable.cell} pr-4 text-right`}>{count(row.orders)}</td>
                      <td className="py-[14px] pr-5">
                        <ShareBar share={row.share} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
        <section aria-labelledby="traffic-funnel" className={`${card} flex w-full flex-col gap-4 p-6 xl:w-[420px] xl:shrink-0`}>
          <h2 id="traffic-funnel" className="text-[16px] font-semibold text-[#111]">
            Checkout funnel
          </h2>
          <ol className="flex flex-col gap-4">
            {checkoutFunnel.map((row) => (
              <li key={row.step} className="flex flex-col gap-1.5">
                <div className="flex items-start justify-between gap-4 text-[13px] text-[#111]">
                  <span className="font-medium">{row.step}</span>
                  <span className="font-semibold">{count(row.visitors)}</span>
                </div>
                <ShareBar share={row.share} />
              </li>
            ))}
          </ol>
        </section>
      </div>
    </>
  )
}

export default WebsiteTraffic

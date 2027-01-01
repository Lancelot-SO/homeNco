import { useId, useState } from 'react'
import calendarIcon from '../../assets/reports/calendar-muted-16.svg'
import downloadIcon from '../../assets/reports/download-white-16.svg'
import chevronDown from '../../assets/icons/chevron-down-ink-14.svg'
import checkIcon from '../../assets/icons/check-white-12.svg'
import Button from '../Button'
import Checkbox from '../Checkbox'
import Modal, { ModalActions } from '../Modal'
import SelectField from '../SelectField'
import { downloadCsv } from '../../data/csv'
import { useCatalogue } from '../../data/productsStore'
import { accountsEmail, exportFormats, exportReports, fileDate, rangeDays, reportStores, transactionRanges } from '../../data/reports'
import { useOrders } from '../../session/orders'

const fileName = (report, range, store) => `${report.id}-${store ? `${store.id}-` : ''}${range}-${fileDate()}.csv`

// "Export report" dialog: pick a report, dates, format and stores, then download.
// `onDone(message)` closes it and hands the page a line to confirm what was saved.
function ExportReportModal({ initialReport = 'transactions', initialStores, onClose, onDone }) {
  const [reportId, setReportId] = useState(initialReport)
  const [range, setRange] = useState('month')
  const [format, setFormat] = useState(exportFormats[0])
  const [storeIds, setStoreIds] = useState(initialStores ?? reportStores.map((store) => store.id))
  const [perStore, setPerStore] = useState(true)
  const [emailCopy, setEmailCopy] = useState(false)
  const [error, setError] = useState('')
  const { orders } = useOrders()
  const { products } = useCatalogue()
  const data = { orders, products }
  const datesId = useId()
  const errorId = useId()

  const toggleStore = (id, on) => {
    setStoreIds((current) => (on ? [...current, id] : current.filter((entry) => entry !== id)))
    setError('')
  }

  const download = (event) => {
    event.preventDefault()
    if (storeIds.length === 0) {
      setError('Choose at least one store')
      return
    }
    const report = exportReports.find((entry) => entry.id === reportId)
    const days = rangeDays(range)
    const chosen = reportStores.filter((store) => storeIds.includes(store.id))
    if (perStore && chosen.length > 1) chosen.forEach((store) => downloadCsv(fileName(report, range, store), report.rows([store.id], days, data)))
    else downloadCsv(fileName(report, range, chosen.length === 1 ? chosen[0] : null), report.rows(storeIds, days, data))

    const files = perStore && chosen.length > 1 ? `${chosen.length} files` : '1 file'
    // Only CSV can be written in the browser; say so rather than hand over a mislabelled file.
    const formatNote = format.startsWith('CSV') ? '' : ' Saved as CSV: Excel and PDF files need the reporting service.'
    const emailNote = emailCopy ? ` Emailing a copy to ${accountsEmail} needs the reporting service too.` : ''
    onDone(`${report.title} downloaded (${files}).${formatNote}${emailNote}`)
  }

  return (
    <Modal title="Export report" subtitle="Download a report for one store, a few, or all three." onClose={onClose} width="max-w-[520px]">
      <form onSubmit={download} noValidate className="flex flex-col gap-5">
        <fieldset className="flex flex-col gap-2">
          <legend className="sr-only">Report</legend>
          {exportReports.map((report) => {
            const selected = report.id === reportId
            return (
              <label key={report.id} className={`flex cursor-pointer items-center gap-2.5 rounded-[12px] border px-[14px] py-3 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand ${selected ? 'border-brand' : 'border-line hover:bg-[#fbfaf9]'}`}>
                <input type="radio" name="report" value={report.id} checked={selected} onChange={() => setReportId(report.id)}className="sr-only" />
                <span aria-hidden="true" className={`flex size-4 shrink-0 items-center justify-center rounded-full border bg-white ${selected ? 'border-brand' : 'border-[#d2d0cc]'}`}>
                  {selected && <span className="size-2 rounded-full bg-brand" />}
                </span>
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="text-[13px] font-semibold text-[#111]">{report.title}</span>
                  <span className="text-[12px] text-[#6b6b6b]">{report.detail}</span>
                </span>
              </label>
            )
          })}
        </fieldset>
        <div className="flex flex-col gap-4 sm:flex-row">
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <label htmlFor={datesId} className="text-[12px] font-medium text-[#4a4a4a]">
              Dates
            </label>
            <div className="relative">
              <img src={calendarIcon} alt="" className="pointer-events-none absolute top-1/2 left-[14px] -translate-y-1/2" />
              <select id={datesId} value={range} onChange={(event) => setRange(event.target.value)} className="w-full appearance-none rounded-[10px] border border-line bg-white py-[11px] pr-10 pl-[38px] text-[14px] font-medium text-[#111] outline-none focus:border-brand">
                {transactionRanges.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <img src={chevronDown} alt="" className="pointer-events-none absolute top-1/2 right-[14px] -translate-y-1/2" />
            </div>
          </div>
          <SelectField label="Format" className="flex-1" value={format} onChange={setFormat} options={exportFormats} />
        </div>
        <fieldset aria-describedby={error ? errorId : undefined} className="flex flex-col gap-2">
          <legend className="pb-2 text-[13px] font-medium text-[#1c1c1c]">Stores</legend>
          <div className="flex flex-wrap gap-2">
            {reportStores.map((store) => {
              const checked = storeIds.includes(store.id)
              return (
                <label key={store.id} className={`flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-[10px] border-[1.5px] bg-white px-3 py-2.5 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand ${checked ? 'border-brand' : 'border-line'}`}>
                  <input type="checkbox" checked={checked} onChange={(event) => toggleStore(store.id, event.target.checked)} className="sr-only" />
                  <span aria-hidden="true" className={`flex size-4 shrink-0 items-center justify-center rounded-[4px] border ${checked ? 'border-brand bg-brand' : 'border-[#d2d0cc] bg-white'}`}>
                    {checked && <img src={checkIcon} alt="" />}
                  </span>
                  <span aria-hidden="true" style={{ backgroundColor: store.color }} className="size-2 shrink-0 rounded-full" />
                  <span className="text-[13px] font-medium whitespace-nowrap text-[#1c1c1c]">{store.name}</span>
                </label>
              )
            })}
          </div>
          {error && (
            <p id={errorId} role="alert" className="text-[12px] font-medium text-[#b42318]">
              {error}
            </p>
          )}
        </fieldset>
        <Checkbox size="sm" checked={perStore} onChange={setPerStore} className="self-start">
          One file per store (one Excel tab each)
        </Checkbox>
        <Checkbox size="sm" checked={emailCopy} onChange={setEmailCopy} className="self-start">
          Email a copy to {accountsEmail}
        </Checkbox>
        <ModalActions>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" icon={downloadIcon}>
            Download
          </Button>
        </ModalActions>
      </form>
    </Modal>
  )
}

export default ExportReportModal

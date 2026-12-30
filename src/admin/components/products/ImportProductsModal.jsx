import { useRef, useState } from 'react'
import packageIcon from '../../assets/icons/package-18.svg'
import downloadIcon from '../../assets/products/download-16.svg'
import shareIcon from '../../assets/products/share-28.svg'
import trashIcon from '../../assets/products/trash-18.svg'
import Button from '../Button'
import Checkbox from '../Checkbox'
import Modal, { ModalActions, ModalRow } from '../Modal'
import { focusRing } from '../styles'
import { downloadCsv } from '../../data/csv'
import { importTemplateRows } from '../../data/products'
import { maxImportRows, problemSummary, productFromRow, readProductsCsv } from '../../data/productsImport'

const steps = ['Upload', 'Check', 'Import']

// Upload a spreadsheet, check it, then add its rows to the store's catalogue. The file is read in the browser and
// never leaves it. `onImport({ added, updated })` receives new products and [{ id, patch }] for matched SKUs.
function ImportProductsModal({ store, products, onImport, onClose }) {
  const [step, setStep] = useState(0)
  const [file, setFile] = useState(null)
  const [error, setError] = useState('')
  const [dragging, setDragging] = useState(false)
  const [updateExisting, setUpdateExisting] = useState(true)
  const [result, setResult] = useState(null)
  const input = useRef(null)

  const choose = async (chosen) => {
    if (!chosen) return
    setFile(null)
    if (/\.xlsx?$/i.test(chosen.name)) return setError('Excel files can’t be read here yet. In Excel choose File › Save as › CSV, then upload that file.')
    if (!/\.csv$/i.test(chosen.name)) return setError('Choose a CSV file.')
    const read = readProductsCsv(await chosen.text())
    if (read.error) return setError(read.error)
    setError('')
    return setFile({ name: chosen.name, rows: read.rows })
  }

  const clean = file ? file.rows.filter((row) => !row.problem) : []
  const problems = file ? file.rows.filter((row) => row.problem) : []
  const bySku = new Map(products.map((product) => [product.sku.toLowerCase(), product]))
  const matched = clean.filter((row) => row.sku && bySku.has(row.sku.toLowerCase()))
  const fresh = clean.filter((row) => !matched.includes(row))
  const toUpdate = updateExisting ? matched : []

  const runImport = () => {
    const taken = new Set(products.map((product) => product.id))
    const added = fresh.map((row) => productFromRow(row, store.id, taken))
    const updated = toUpdate.map((row) => ({ id: bySku.get(row.sku.toLowerCase()).id, patch: { name: row.name, price: row.price, wasPrice: row.wasPrice } }))
    onImport({ added, updated })
    setResult({ added: added.length, updated: updated.length, skipped: problems.length + (matched.length - toUpdate.length) })
    setStep(2)
  }

  return (
    <Modal title="Import products" subtitle="Add or update many products at once from a spreadsheet." onClose={onClose} width="max-w-[600px]">
      <ol className="flex gap-2">
        {steps.map((name, index) => (
          <li key={name} aria-current={index === step ? 'step' : undefined} className={`flex gap-2 rounded-[10px] px-2.5 py-1.5 text-[12px] font-semibold ${index === step ? 'bg-brand text-white' : 'bg-[#f5f5f5] text-[#4a4a4a]'}`}>
            <span>{index + 1}</span>
            {name}
          </li>
        ))}
      </ol>

      {step === 0 && (
        <>
          <button
            type="button"
            onClick={() => input.current.click()}
            onDragOver={(event) => {
              event.preventDefault()
              setDragging(true)
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(event) => {
              event.preventDefault()
              setDragging(false)
              choose(event.dataTransfer.files[0])
            }}
            className={`flex flex-col items-center gap-2.5 rounded-[14px] border border-dashed p-8 transition-colors ${focusRing} ${dragging ? 'border-brand bg-[#efeeeb]' : 'border-[#ccc] bg-[#f5f5f5] hover:bg-[#efeeeb]'}`}
          >
            <img src={shareIcon} alt="" />
            <span className="text-[15px] font-semibold text-[#111]">Drop your CSV or Excel file here</span>
            <span className="text-[13px] text-[#6b6b6b]">or browse files · up to {maxImportRows.toLocaleString('en-GB')} rows</span>
          </button>
          <input
            ref={input}
            type="file"
            accept=".csv,.xlsx,.xls"
            className="sr-only"
            tabIndex={-1}
            aria-label="Spreadsheet to import"
            onChange={(event) => {
              choose(event.target.files[0])
              event.target.value = ''
            }}
          />
          {error && (
            <p role="alert" className="-mt-2 text-[13px] font-medium text-[#b42318]">
              {error}
            </p>
          )}
          {file && (
            <div className="flex items-center gap-3 rounded-[12px] border border-line px-[14px] py-3">
              <span className="flex shrink-0 rounded-[8px] bg-[#f5f5f5] p-2">
                <img src={packageIcon} alt="" />
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <p className="truncate text-[14px] font-semibold text-[#111]">{file.name}</p>
                <p className={`text-[12px] ${problems.length ? 'text-[#b42318]' : 'text-[#6b6b6b]'}`}>{[`${file.rows.length} row${file.rows.length === 1 ? '' : 's'}`, problemSummary(file.rows)].filter(Boolean).join(' · ')}</p>
              </div>
              <button type="button" onClick={() => setFile(null)} aria-label={`Remove ${file.name}`} className={`shrink-0 rounded-[4px] ${focusRing}`}>
                <img src={trashIcon} alt="" />
              </button>
            </div>
          )}
          <button type="button" onClick={() => downloadCsv('products-template.csv', importTemplateRows)} className={`flex items-center gap-2 self-start rounded-[4px] text-[13px] font-semibold text-[#111] hover:underline ${focusRing}`}>
            <img src={downloadIcon} alt="" />
            Download the template
          </button>
          <Checkbox size="sm" checked={updateExisting} onChange={setUpdateExisting} className="self-start">
            Update existing products when the SKU matches
          </Checkbox>
          <ModalActions>
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button disabled={!file} onClick={() => setStep(1)}>
              {file ? `Check ${file.rows.length} row${file.rows.length === 1 ? '' : 's'}` : 'Check rows'}
            </Button>
          </ModalActions>
        </>
      )}

      {step === 1 && (
        <>
          <div className="flex flex-col gap-1 rounded-[12px] border border-line p-[14px]">
            <ModalRow label="New products">{fresh.length}</ModalRow>
            <ModalRow label={updateExisting ? 'Existing products to update' : 'Existing products (left as they are)'}>{matched.length}</ModalRow>
            <ModalRow label="Rows that need attention" tone={problems.length ? 'text-[#b42318]' : undefined}>
              {problems.length}
            </ModalRow>
          </div>
          {problems.length > 0 && (
            <div className="flex flex-col gap-1.5 rounded-[12px] bg-[#fcf0ed] p-[14px] text-[13px]">
              <p className="font-semibold text-[#b42318]">These rows will be skipped</p>
              <ul className="flex max-h-[120px] flex-col gap-1 overflow-y-auto text-[#4a4a4a]">
                {problems.map((row) => (
                  <li key={row.line}>
                    Row {row.line}: {row.name || 'no name'} · {row.problem}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <p className="text-[13px] text-[#4a4a4a]">New products are added to {store.name}. Fix skipped rows in your spreadsheet and import it again.</p>
          <ModalActions>
            <Button variant="secondary" onClick={() => setStep(0)}>
              Back
            </Button>
            <Button disabled={fresh.length + toUpdate.length === 0} onClick={runImport}>
              Import {fresh.length + toUpdate.length} product{fresh.length + toUpdate.length === 1 ? '' : 's'}
            </Button>
          </ModalActions>
        </>
      )}

      {step === 2 && (
        <>
          <div role="status" className="flex flex-col gap-1 rounded-[12px] bg-[#e8f7ee] p-[14px]">
            <p className="text-[14px] font-semibold text-[#027a48]">Import finished</p>
            <p className="text-[13px] text-[#4a4a4a]">
              {result.added} added, {result.updated} updated, {result.skipped} skipped.
            </p>
          </div>
          <ModalActions>
            <Button onClick={onClose}>Done</Button>
          </ModalActions>
        </>
      )}
    </Modal>
  )
}

export default ImportProductsModal

import { useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import eyeIcon from '../../assets/icons/eye-16.svg'
import closeIcon from '../../assets/products/close-12.svg'
import plusIcon from '../../assets/products/plus-20.svg'
import Button from '../../components/Button'
import Field from '../../components/Field'
import PageHeader from '../../components/PageHeader'
import SelectField from '../../components/SelectField'
import StatusPill from '../../components/StatusPill'
import Breadcrumb from '../../components/products/Breadcrumb'
import DeleteProductModal from '../../components/products/DeleteProductModal'
import PlainSelect from '../../components/products/PlainSelect'
import { card, focusRing, textLink } from '../../components/styles'
import { buildVariants, categoryOptions, categoryValue, productStock, splitCategory, stockState, variantName } from '../../data/products'
import { useCatalogue } from '../../data/productsStore'
import { storeById, stores } from '../../data/stores'
import { useAdmin } from '../../session/admin'

const separator = ' · '
const shownAtFirst = 8
const variantStates = { out: { label: 'Out of stock', tone: 'danger' }, low: { label: 'Low', tone: 'warning' }, ok: { label: 'Active', tone: 'success' } }
const smallInput = 'rounded-[10px] border bg-white px-2.5 py-2 text-[13px] font-medium text-[#111] outline-none focus:border-brand'
const heading = 'text-[16px] font-semibold text-[#111]'

const validPrice = (text) => /^\d+(\.\d{1,2})?$/.test(text.trim()) && Number(text) > 0
const validStock = (text) => /^\d+$/.test(text.trim())

function Editor({ product }) {
  const { user } = useAdmin()
  const { updateProduct, removeProduct, setStock } = useCatalogue()
  const navigate = useNavigate()
  const fileInput = useRef(null)
  const [status, setStatus] = useState(product.status)
  const [storeId, setStoreId] = useState(product.storeId)
  const [category, setCategory] = useState(categoryValue(product, separator))
  const [tags, setTags] = useState(product.tags)
  const [photos, setPhotos] = useState(product.photos)
  const [options, setOptions] = useState(product.options)
  // What is typed in the table, by variant id. Stock is what can be sold; units already in orders are added back on save.
  const [variants, setVariants] = useState(product.variants)
  const [typed, setTyped] = useState(() => Object.fromEntries(product.variants.map((variant) => [variant.id, { price: variant.price.toFixed(2), stock: String(Math.max(0, variant.onHand - variant.reserved)) }])))
  const [editing, setEditing] = useState(null)
  const [newValue, setNewValue] = useState('')
  const [newOption, setNewOption] = useState(null)
  const [bulkPrice, setBulkPrice] = useState(null)
  const [showAll, setShowAll] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(false)

  const store = storeById(storeId)
  const categories = categoryOptions(storeId, separator)
  const entry = (variant) => typed[variant.id] ?? { price: product.price.toFixed(2), stock: '0' }
  const stock = productStock(product)
  const sold30 = product.variants.reduce((total, variant) => total + variant.sold30, 0)

  const changeOptions = (next) => {
    const kept = next.filter((option) => option.values.length)
    setOptions(kept)
    setVariants(buildVariants(product, kept, variants))
  }
  const removeValue = (name, value) => changeOptions(options.map((option) => (option.name === name ? { ...option, values: option.values.filter((item) => item !== value) } : option)))
  const addValue = (event) => {
    event.preventDefault()
    const value = newValue.trim()
    const option = options.find((item) => item.name === editing)
    if (!value || option.values.some((item) => item.toLowerCase() === value.toLowerCase())) return
    changeOptions(options.map((item) => (item === option ? { ...item, values: [...item.values, value] } : item)))
    setNewValue('')
  }
  const addOption = (event) => {
    event.preventDefault()
    const name = newOption.name.trim()
    const values = [...new Set(newOption.values.split(',').map((value) => value.trim()).filter(Boolean))]
    if (!name || values.length === 0 || options.some((option) => option.name.toLowerCase() === name.toLowerCase())) return
    changeOptions([...options, { name, values }])
    setNewOption(null)
  }
  const type = (variant, patch) => {
    setTyped((current) => ({ ...current, [variant.id]: { ...entry(variant), ...patch } }))
    setNotice('')
  }
  const applyBulkPrice = (event) => {
    event.preventDefault()
    if (!validPrice(bulkPrice)) return
    setTyped((current) => Object.fromEntries(variants.map((variant) => [variant.id, { ...(current[variant.id] ?? entry(variant)), price: Number(bulkPrice).toFixed(2) }])))
    setBulkPrice(null)
  }
  const changeStore = (id) => {
    setStoreId(id)
    setCategory(categoryOptions(id, separator)[0])
  }
  const addPhotos = (files) => {
    // Shown from the browser's own copy of the file; nothing is uploaded.
    setPhotos((current) => [...current, ...[...files].filter((file) => file.type.startsWith('image/')).map((file) => URL.createObjectURL(file))])
  }

  const save = () => {
    if (variants.some((variant) => !validPrice(entry(variant).price) || !validStock(entry(variant).stock))) {
      setNotice('')
      return setError('Check the highlighted prices and stock: prices must be above 0 and stock a whole number.')
    }
    const next = variants.map((variant) => ({ ...variant, price: Number(entry(variant).price), onHand: Number(entry(variant).stock) + variant.reserved }))
    // Counts that changed here go through the stock history like any other adjustment.
    next.forEach((variant) => {
      if (product.variants.some((old) => old.id === variant.id)) setStock(variant.id, variant.onHand, { reason: 'Stock count correction', by: user.name, reference: 'Product page' })
    })
    updateProduct(product.id, { status, storeId, tags: tags.trim(), photos, options, variants: next, price: Math.min(...next.map((variant) => variant.price)), ...splitCategory(category, separator) })
    setVariants(next)
    setError('')
    return setNotice('Changes saved.')
  }

  const visible = showAll ? variants : variants.slice(0, shownAtFirst)

  return (
    <>
      <Breadcrumb to="/admin/products" parent="Products">
        {product.name}
      </Breadcrumb>
      <PageHeader
        title={product.name}
        actions={
          <>
            <Button variant="outline" icon={eyeIcon} href={store.storefront} target="_blank" rel="noreferrer">
              Preview
            </Button>
            <Button onClick={save}>Save changes</Button>
          </>
        }
      >
        {store.name} · {category} · last edited today by {user.name}
      </PageHeader>
      <p role="status" className={notice ? '-my-2 text-[13px] font-medium text-[#027a48]' : 'sr-only'}>
        {notice}
      </p>
      {error && (
        <p role="alert" className="-my-2 text-[13px] font-medium text-[#b42318]">
          {error}
        </p>
      )}
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-5">
          <section className={`${card} flex flex-col gap-4 p-6`}>
            <h2 className={heading}>Options</h2>
            {options.length === 0 && <p className="text-[13px] text-[#4a4a4a]">This product is sold as it is, with no sizes or colours to choose from.</p>}
            {options.map((option) => (
              <div key={option.name} className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <p className="w-[70px] shrink-0 text-[13px] font-semibold text-[#111]">{option.name}</p>
                <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                  {option.values.map((value) => (
                    <span key={value} className="flex items-center gap-1.5 rounded-[10px] border border-line px-2.5 py-1.5 text-[13px] font-medium text-[#111]">
                      {value}
                      <button type="button" onClick={() => removeValue(option.name, value)} aria-label={`Remove ${option.name.toLowerCase()} ${value}`} className={`rounded-[4px] ${focusRing}`}>
                        <img src={closeIcon} alt="" />
                      </button>
                    </span>
                  ))}
                  {editing === option.name && (
                    <form onSubmit={addValue} className="flex items-center gap-2">
                      <input autoFocus value={newValue} onChange={(event) => setNewValue(event.target.value)} aria-label={`New ${option.name.toLowerCase()}`} placeholder={`Add ${option.name.toLowerCase()}`} className={`${smallInput} w-[120px] border-line py-1.5`} />
                      <Button type="submit" variant="secondary" size="xs">
                        Add
                      </Button>
                    </form>
                  )}
                </div>
                <button
                  type="button"
                  aria-expanded={editing === option.name}
                  onClick={() => {
                    setEditing(editing === option.name ? null : option.name)
                    setNewValue('')
                  }}
                  className={`${textLink} text-[13px]`}
                >
                  {editing === option.name ? 'Done' : 'Edit'}
                </button>
              </div>
            ))}
            {newOption ? (
              <form onSubmit={addOption} className="flex flex-wrap items-end gap-3">
                <Field label="Option name" value={newOption.name} onChange={(event) => setNewOption({ ...newOption, name: event.target.value })} placeholder="Material" className="w-[180px]" autoFocus />
                <Field label="Values, separated by commas" value={newOption.values} onChange={(event) => setNewOption({ ...newOption, values: event.target.value })} placeholder="Linen, Cotton" className="min-w-[200px] flex-1" />
                <Button type="submit" variant="secondary">
                  Add option
                </Button>
                <Button variant="secondary" onClick={() => setNewOption(null)}>
                  Cancel
                </Button>
              </form>
            ) : (
              options.length < 3 && (
                <button type="button" onClick={() => setNewOption({ name: '', values: '' })} className={`${textLink} self-start text-[13px]`}>
                  Add an option
                </button>
              )
            )}
          </section>

          <section className={`${card} flex flex-col gap-4 p-6`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className={heading}>Variants · {variants.length}</h2>
              {bulkPrice === null ? (
                <button type="button" onClick={() => setBulkPrice('')} className={`${textLink} text-[13px]`}>
                  Bulk edit price
                </button>
              ) : (
                <form onSubmit={applyBulkPrice} className="flex items-center gap-2">
                  <input autoFocus inputMode="decimal" value={bulkPrice} onChange={(event) => setBulkPrice(event.target.value)} aria-label="Price for every variant (GHS)" placeholder="420.00" className={`${smallInput} w-[96px] border-line`} />
                  <Button type="submit" size="xs" disabled={!validPrice(bulkPrice)}>
                    Apply to all
                  </Button>
                  <Button variant="secondary" size="xs" onClick={() => setBulkPrice(null)}>
                    Cancel
                  </Button>
                </form>
              )}
            </div>
            <div className="relative overflow-x-auto rounded-[12px] border border-line">
              <table className="w-full min-w-[520px] table-fixed border-collapse">
                <colgroup>
                  <col />
                  <col className="w-[146px]" />
                  <col className="w-[106px]" />
                  <col className="w-[150px]" />
                </colgroup>
                <thead>
                  <tr className="bg-[#f5f5f5] text-left text-[11px] font-semibold text-[#6b6b6b]">
                    <th scope="col" className="py-3 pr-4 pl-5 font-semibold">Variant</th>
                    <th scope="col" className="py-3 pr-4 font-semibold">PRICE (GHS)</th>
                    <th scope="col" className="py-3 pr-4 font-semibold">Stock</th>
                    <th scope="col" className="py-3 pr-5 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((variant) => {
                    const name = variantName(variant) || 'One size'
                    const value = entry(variant)
                    const state = variantStates[validStock(value.stock) ? stockState(product, { ...variant, onHand: Number(value.stock) + variant.reserved }) : 'ok']
                    return (
                      <tr key={variant.id} className="border-t border-line">
                        <td className="py-[14px] pr-4 pl-5">
                          <div className="flex min-w-0 flex-col gap-0.5">
                            <span className="truncate text-[14px] font-semibold text-[#111]">{name}</span>
                            <span className="truncate text-[12px] text-[#6b6b6b]">{variant.sku}</span>
                          </div>
                        </td>
                        <td className="py-[14px] pr-4">
                          <input inputMode="decimal" value={value.price} onChange={(event) => type(variant, { price: event.target.value })} aria-label={`Price of ${name} in GHS`} aria-invalid={!validPrice(value.price) || undefined} className={`${smallInput} w-[84px] ${validPrice(value.price) ? 'border-line' : 'border-[#b42318]'}`} />
                        </td>
                        <td className="py-[14px] pr-4">
                          <input inputMode="numeric" value={value.stock} onChange={(event) => type(variant, { stock: event.target.value })} aria-label={`Stock of ${name}`} aria-invalid={!validStock(value.stock) || undefined} className={`${smallInput} w-[56px] ${validStock(value.stock) ? 'border-line' : 'border-[#b42318]'}`} />
                        </td>
                        <td className="py-[14px] pr-5">
                          <StatusPill tone={state.tone} className="!rounded-[10px]">
                            {state.label}
                          </StatusPill>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            {variants.length > shownAtFirst && (
              <button type="button" aria-expanded={showAll} onClick={() => setShowAll(!showAll)} className={`${textLink} self-start text-[13px]`}>
                {showAll ? `Show first ${shownAtFirst} variants` : `Show all ${variants.length} variants`}
              </button>
            )}
          </section>
        </div>

        <div className="flex w-full shrink-0 flex-col gap-5 lg:w-[340px]">
          <section className={`${card} flex flex-col gap-4 p-6`}>
            <h2 className={heading}>Status</h2>
            <PlainSelect
              aria-label="Status"
              value={status}
              onChange={setStatus}
              options={[
                { value: 'active', label: `Active · visible on ${store.name}` },
                { value: 'draft', label: 'Draft · hidden from shoppers' },
                { value: 'archived', label: 'Archived · kept for your records' },
              ]}
            />
            <dl className="flex flex-col gap-4 text-[13px]">
              {[
                ['Total stock', `${stock.available.toLocaleString('en-GB')} unit${stock.available === 1 ? '' : 's'}`],
                ['Sold (30 days)', sold30.toLocaleString('en-GB')],
                ['Rating', product.reviews ? `${product.rating} · ${product.reviews} reviews` : 'No reviews yet'],
              ].map(([label, value]) => (
                <div key={label} className="flex items-start justify-between gap-4 py-0.5">
                  <dt className="text-[#4a4a4a]">{label}</dt>
                  <dd className="text-right font-medium text-[#111]">{value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className={`${card} flex flex-col gap-4 p-6`}>
            <h2 className={heading}>Photos</h2>
            <ul className="grid grid-cols-3 gap-[13px]">
              {photos.map((photo, index) => (
                // Photos have no id of their own and two can be the same picture.
                <li key={`${photo}-${index}`} className="group relative aspect-square overflow-hidden rounded-[14px] bg-[#f5f5f5]">
                  {photo && <img src={photo} alt={`Photo ${index + 1} of ${product.name}`} className="size-full object-cover" />}
                  <button
                    type="button"
                    onClick={() => setPhotos(photos.filter((_, position) => position !== index))}
                    aria-label={`Remove photo ${index + 1}`}
                    className={`absolute top-1.5 right-1.5 flex size-6 items-center justify-center rounded-full bg-white opacity-0 shadow-[0_1px_4px_0_#00000029] transition-opacity group-hover:opacity-100 focus-visible:opacity-100 ${focusRing}`}
                  >
                    <img src={closeIcon} alt="" />
                  </button>
                </li>
              ))}
              <li className="aspect-square">
                <button type="button" onClick={() => fileInput.current.click()} aria-label="Add photos" className={`flex size-full items-center justify-center rounded-[14px] border border-line bg-white transition-colors hover:bg-[#f6f5f3] ${focusRing}`}>
                  <img src={plusIcon} alt="" />
                </button>
              </li>
            </ul>
            <input
              ref={fileInput}
              type="file"
              accept="image/*"
              multiple
              className="sr-only"
              tabIndex={-1}
              aria-label="Photos to add"
              onChange={(event) => {
                addPhotos(event.target.files)
                event.target.value = ''
              }}
            />
          </section>

          <section className={`${card} flex flex-col gap-4 p-6`}>
            <h2 className={heading}>Organise</h2>
            <SelectField label="Store" value={storeId} onChange={changeStore} options={stores.map((item) => ({ value: item.id, label: item.name }))} />
            <SelectField label="Category" value={categories.includes(category) ? category : categories[0]} onChange={setCategory} options={categories} />
            <Field label="Tags" value={tags} onChange={(event) => setTags(event.target.value)} placeholder="linen, new season, workwear" inputClassName="rounded-[12px]" />
          </section>

          <button type="button" onClick={() => setDeleting(true)} className={`self-start rounded-[4px] text-[13px] font-semibold text-[#b42318] hover:underline ${focusRing}`}>
            Delete product
          </button>
        </div>
      </div>
      {deleting && (
        <DeleteProductModal
          product={product}
          onClose={() => setDeleting(false)}
          onArchive={() => {
            updateProduct(product.id, { status: 'archived' })
            navigate('/admin/products', { state: { notice: `${product.name} archived.` } })
          }}
          onDelete={() => {
            removeProduct(product.id)
            navigate('/admin/products', { state: { notice: `${product.name} deleted.` } })
          }}
        />
      )}
    </>
  )
}

function ProductEdit() {
  const { productId } = useParams()
  const { products } = useCatalogue()
  const product = products.find((entry) => entry.id === productId)
  if (!product)
    return (
      <>
        <PageHeader title="Product not found">This product may have been deleted.</PageHeader>
        <Link to="/admin/products" className={`${textLink} self-start text-[14px]`}>
          Back to products
        </Link>
      </>
    )
  // Keyed so that opening another product starts from that product's details.
  return <Editor key={product.id} product={product} />
}

export default ProductEdit

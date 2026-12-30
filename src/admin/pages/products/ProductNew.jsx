import { useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import eyeIcon from '../../assets/icons/eye-16.svg'
import checkIcon from '../../assets/products/check-white-16.svg'
import closeIcon from '../../assets/products/close-12.svg'
import radioOff from '../../assets/products/radio-off-18.svg'
import radioOn from '../../assets/products/radio-on-18.svg'
import shareIcon from '../../assets/products/share-20.svg'
import Button from '../../components/Button'
import Chip from '../../components/Chip'
import Field from '../../components/Field'
import PageHeader from '../../components/PageHeader'
import SelectField from '../../components/SelectField'
import TextAreaField from '../../components/TextAreaField'
import Toggle from '../../components/Toggle'
import Breadcrumb from '../../components/products/Breadcrumb'
import PlainSelect from '../../components/products/PlainSelect'
import { focusRing, textLink } from '../../components/styles'
import { buildVariants, categoryOptions, productLabels, productStatuses, slugify, splitCategory, storeCatalogue, variantName } from '../../data/products'
import { useCatalogue } from '../../data/productsStore'
import { storeById, stores } from '../../data/stores'
import { useAdmin } from '../../session/admin'

const separator = ' › '
const maxPhotos = 8
const maxPhotoBytes = 5 * 1024 * 1024
const shownAtFirst = 3
const section = 'flex flex-col gap-4 rounded-[18px] border border-[#e7e5e1] bg-white px-6 py-[22px]'
const sideSection = 'flex flex-col gap-3 rounded-[18px] border border-[#e7e5e1] bg-white px-5 py-[18px]'
const sideHeading = 'text-[15px] font-semibold text-[#1f1d1a]'
const cellInput = 'rounded-[8px] border border-line bg-white px-2 py-1 text-[14px] text-[#1f1d1a] outline-none focus:border-brand'

const money = (text) => (/^\d+(\.\d{1,2})?$/.test(text.trim()) ? Number(text) : NaN)

function SectionHead({ title, children }) {
  return (
    <div className="flex flex-col gap-1">
      <h2 className="text-[17px] font-semibold text-[#1f1d1a]">{title}</h2>
      {children && <p className="text-[13px] text-[#5b5853]">{children}</p>}
    </div>
  )
}

// One option ("Colour", "Size"): its values as chips (press one to remove it) and a small box to add another.
function OptionRow({ name, values, onChange }) {
  const [adding, setAdding] = useState(false)
  const [text, setText] = useState('')
  const add = (event) => {
    event.preventDefault()
    const value = text.trim()
    if (value && !values.some((item) => item.toLowerCase() === value.toLowerCase())) onChange([...values, value])
    setText('')
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      <p className="w-[68px] shrink-0 text-[13px] font-medium text-[#5b5853]">{name}</p>
      {values.map((value) => (
        <button key={value} type="button" onClick={() => onChange(values.filter((item) => item !== value))} aria-label={`Remove ${name.toLowerCase()} ${value}`} className={`rounded-[10px] border border-brand bg-brand px-3 py-[7px] text-[13px] font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#5a2410] ${focusRing}`}>
          {value}
        </button>
      ))}
      {adding ? (
        <form onSubmit={add} className="flex items-center gap-2">
          <input autoFocus value={text} onChange={(event) => setText(event.target.value)} onBlur={() => !text && setAdding(false)} aria-label={`New ${name.toLowerCase()}`} placeholder={name === 'Size' ? '24cm' : 'Cream'} className="w-[110px] rounded-[10px] border border-line bg-white px-3 py-[7px] text-[13px] font-medium text-[#111] outline-none focus:border-brand" />
          <Button type="submit" variant="secondary" size="xs">
            Add
          </Button>
        </form>
      ) : (
        <Chip onClick={() => setAdding(true)}>+ Add</Chip>
      )}
    </div>
  )
}

function ProductNew() {
  const { store: currentStore } = useAdmin()
  const { products, addProduct } = useCatalogue()
  const navigate = useNavigate()
  const fileInput = useRef(null)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [photos, setPhotos] = useState([])
  const [photoError, setPhotoError] = useState('')
  const [dragging, setDragging] = useState(false)
  const [price, setPrice] = useState('')
  const [wasPrice, setWasPrice] = useState('')
  const [cost, setCost] = useState('')
  const [showUsd, setShowUsd] = useState(true)
  const [colours, setColours] = useState([])
  const [sizes, setSizes] = useState([])
  // Stock typed per variant, keyed by its option values so it survives adding and removing other values.
  const [stockByVariant, setStockByVariant] = useState({})
  const [showAll, setShowAll] = useState(false)
  const [status, setStatus] = useState('active')
  const [storeId, setStoreId] = useState(currentStore.id)
  const [category, setCategory] = useState(categoryOptions(currentStore.id, separator)[1])
  const [brand, setBrand] = useState(storeCatalogue[currentStore.id].brands[0])
  const [labels, setLabels] = useState([])
  const [lowAt, setLowAt] = useState('5')
  const [stopWhenOut, setStopWhenOut] = useState(true)
  const [errors, setErrors] = useState({})

  const options = [
    { name: 'Colour', values: colours },
    { name: 'Size', values: sizes },
  ].filter((option) => option.values.length)
  const id = slugify(name) || 'new-product'
  // Made up in the store's pattern, e.g. HC-CO-0265: store, category, a running number.
  const sku = `${storeCatalogue[storeId].skuPrefix}-${category.slice(0, 2).toUpperCase()}-${String(products.length + 241).padStart(4, '0')}`
  const sellingPrice = money(price)
  const variants = buildVariants({ id, sku, price: sellingPrice || 0 }, options)
  const key = (variant) => variant.values.join('|')
  const stockOf = (variant) => stockByVariant[key(variant)] ?? ''
  const totalStock = variants.reduce((total, variant) => total + (Number(stockOf(variant)) || 0), 0)
  const visible = showAll ? variants : variants.slice(0, shownAtFirst)

  const changeStore = (next) => {
    setStoreId(next)
    setCategory(categoryOptions(next, separator)[1])
    setBrand(storeCatalogue[next].brands[0])
  }
  const addPhotos = (files) => {
    const images = [...files].filter((file) => /^image\/(jpeg|png)$/.test(file.type))
    const fits = images.filter((file) => file.size <= maxPhotoBytes)
    const room = maxPhotos - photos.length
    setPhotoError(images.length < files.length ? 'Only JPG and PNG photos can be added.' : fits.length < images.length ? 'Photos must be 5MB or smaller.' : fits.length > room ? `You can add up to ${maxPhotos} photos.` : '')
    // Shown from the browser's own copy of the file; nothing is uploaded.
    setPhotos((current) => [...current, ...fits.slice(0, room).map((file) => URL.createObjectURL(file))])
  }

  const validate = (publishing) => {
    const found = {}
    if (!name.trim()) found.name = 'Enter a product name.'
    else if (products.some((product) => product.id === id)) found.name = 'A product with this name already exists.'
    if (publishing || price.trim()) {
      if (!(sellingPrice > 0)) found.price = 'Enter a price above 0, such as 680.00.'
    }
    if (wasPrice.trim() && !(money(wasPrice) > (sellingPrice || 0))) found.wasPrice = 'The was price must be higher than the selling price.'
    if (cost.trim() && Number.isNaN(money(cost))) found.cost = 'Enter an amount, such as 410.00.'
    if (!/^\d+$/.test(lowAt.trim())) found.lowAt = 'Enter a whole number of units.'
    if (variants.some((variant) => stockOf(variant) && !/^\d+$/.test(stockOf(variant).trim()))) found.stock = 'Stock must be a whole number for every variant.'
    return found
  }

  const save = (saveAs) => {
    const found = validate(saveAs !== 'draft')
    setErrors(found)
    if (Object.keys(found).length) return
    addProduct({
      id, storeId, name: name.trim(), sku, brand, price: sellingPrice || 0, wasPrice: wasPrice.trim() ? money(wasPrice) : undefined, cost: cost.trim() ? money(cost) : 0, photos, labels, status: saveAs, sold: 0, lowAt: Number(lowAt), tags: '', description: description.trim(), showUsd, stopWhenOut, options,
      ...splitCategory(category, separator),
      variants: variants.map((variant) => ({ ...variant, onHand: Number(stockOf(variant)) || 0 })),
    })
    navigate('/admin/products', { state: { notice: saveAs === 'draft' ? `${name.trim()} saved as a draft.` : `${name.trim()} added to ${storeById(storeId).name}.` } })
  }

  return (
    <>
      <Breadcrumb to="/admin/products" parent="Products">
        Add product
      </Breadcrumb>
      <PageHeader
        title="Add product"
        actions={
          <>
            <Button variant="outline" icon={eyeIcon} href={storeById(storeId).storefront} target="_blank" rel="noreferrer">
              Preview
            </Button>
            <Button variant="outline" onClick={() => save('draft')}>
              Save draft
            </Button>
            <Button icon={checkIcon} onClick={() => save(status === 'draft' ? 'active' : status)}>
              Publish
            </Button>
          </>
        }
      >
        Fill in the details shoppers will see. You can save a draft at any time.
      </PageHeader>
      {Object.keys(errors).length > 0 && (
        <p role="alert" className="-my-2 text-[13px] font-medium text-[#b42318]">
          Some details need another look before this can be saved.
        </p>
      )}
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-5">
          <section className={section}>
            <SectionHead title="Basic details" />
            <Field label="Product name" value={name} onChange={(event) => setName(event.target.value)} error={errors.name} placeholder="Honeycomb Stainless Wok" autoComplete="off" />
            <TextAreaField label="Description" rows={4} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Heavy cast iron holds heat evenly, so jollof cooks through without burning at the bottom. Enamel finish, two sturdy handles, easy to clean." />
          </section>

          <section className={section}>
            <SectionHead title="Images">Add up to {maxPhotos} photos. The first one is the cover on product cards.</SectionHead>
            <div className="flex flex-wrap items-center gap-3">
              {photos.map((photo, index) => (
                <div key={photo} className="group relative size-[112px] shrink-0 overflow-hidden rounded-[14px] bg-[#f6f5f3]">
                  <img src={photo} alt={index === 0 ? 'Cover photo' : `Photo ${index + 1}`} className="size-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setPhotos(photos.filter((item) => item !== photo))}
                    aria-label={`Remove photo ${index + 1}`}
                    className={`absolute top-1.5 right-1.5 flex size-6 items-center justify-center rounded-full bg-white opacity-0 shadow-[0_1px_4px_0_#00000029] transition-opacity group-hover:opacity-100 focus-visible:opacity-100 ${focusRing}`}
                  >
                    <img src={closeIcon} alt="" />
                  </button>
                </div>
              ))}
              {photos.length < maxPhotos && (
                <button
                  type="button"
                  onClick={() => fileInput.current.click()}
                  onDragOver={(event) => {
                    event.preventDefault()
                    setDragging(true)
                  }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={(event) => {
                    event.preventDefault()
                    setDragging(false)
                    addPhotos(event.dataTransfer.files)
                  }}
                  className={`flex h-[112px] min-w-[220px] flex-1 flex-col items-center justify-center gap-1.5 rounded-[14px] border border-dashed transition-colors ${focusRing} ${dragging ? 'border-brand bg-[#efeeeb]' : 'border-[#d2d0cc] bg-[#f6f5f3] hover:bg-[#efeeeb]'}`}
                >
                  <img src={shareIcon} alt="" />
                  <span className="text-[13px] font-semibold text-[#1f1d1a]">Drop photos or browse</span>
                  <span className="text-[12px] text-[#7a7772]">JPG or PNG, up to 5MB</span>
                </button>
              )}
            </div>
            <input
              ref={fileInput}
              type="file"
              accept="image/jpeg,image/png"
              multiple
              className="sr-only"
              tabIndex={-1}
              aria-label="Photos to add"
              onChange={(event) => {
                addPhotos(event.target.files)
                event.target.value = ''
              }}
            />
            {photoError && (
              <p role="alert" className="-mt-1 text-[12px] font-medium text-[#b42318]">
                {photoError}
              </p>
            )}
          </section>

          <section className={section}>
            <SectionHead title="Pricing">Prices are in Ghana cedis. USD is shown to international shoppers automatically.</SectionHead>
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="Selling price (GHS)" inputMode="decimal" value={price} onChange={(event) => setPrice(event.target.value)} error={errors.price} placeholder="680.00" />
              <Field label="Was price (GHS)" inputMode="decimal" value={wasPrice} onChange={(event) => setWasPrice(event.target.value)} error={errors.wasPrice} placeholder="820.00" />
              <Field label="Cost per item (GHS)" inputMode="decimal" value={cost} onChange={(event) => setCost(event.target.value)} error={errors.cost} placeholder="410.00" />
            </div>
            <Toggle checked={showUsd} onChange={setShowUsd} description="Converted at the day’s exchange rate" className="self-start">
              Show USD price to international shoppers
            </Toggle>
          </section>

          <section className={section}>
            <SectionHead title="Variants">Colours and sizes shoppers can choose from.</SectionHead>
            <OptionRow name="Colour" values={colours} onChange={setColours} />
            <OptionRow name="Size" values={sizes} onChange={setSizes} />
            <div className="relative overflow-x-auto rounded-[12px] border border-[#e7e5e1]">
              <table className="w-full min-w-[520px] table-fixed border-collapse text-[14px] text-[#1f1d1a]">
                <colgroup>
                  <col />
                  <col className="w-[136px]" />
                  <col className="w-[96px]" />
                  <col className="w-[170px]" />
                </colgroup>
                <thead>
                  <tr className="bg-[#f6f5f3] text-left text-[12px] text-[#7a7772]">
                    <th scope="col" className="py-3 pr-4 pl-5 font-semibold">Variant</th>
                    <th scope="col" className="py-3 pr-4 font-semibold">PRICE (GHS)</th>
                    <th scope="col" className="py-3 pr-4 text-right font-semibold">Stock</th>
                    <th scope="col" className="py-3 pr-5 font-semibold">SKU</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((variant) => {
                    const label = variantName(variant).replaceAll(' / ', ' · ') || 'One size'
                    return (
                      <tr key={key(variant)} className="border-t border-[#e7e5e1]">
                        <td className="truncate py-[10px] pr-4 pl-5">{label}</td>
                        <td className="py-[10px] pr-4">{sellingPrice > 0 ? sellingPrice.toFixed(2) : '—'}</td>
                        <td className="py-[10px] pr-4 text-right">
                          <input inputMode="numeric" value={stockOf(variant)} onChange={(event) => setStockByVariant({ ...stockByVariant, [key(variant)]: event.target.value })} aria-label={`Stock of ${label}`} placeholder="0" className={`${cellInput} w-[56px] text-right`} />
                        </td>
                        <td className="truncate py-[10px] pr-5">{variant.sku}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            {errors.stock && (
              <p role="alert" className="-mt-1 text-[12px] font-medium text-[#b42318]">
                {errors.stock}
              </p>
            )}
            {variants.length > shownAtFirst && (
              <button type="button" aria-expanded={showAll} onClick={() => setShowAll(!showAll)} className={`${textLink} self-start text-[13px]`}>
                {showAll ? `Show first ${shownAtFirst} variants` : `Show all ${variants.length} variants`}
              </button>
            )}
          </section>
        </div>

        <div className="flex w-full shrink-0 flex-col gap-4 lg:w-[320px]">
          <section className={sideSection}>
            <h2 className={sideHeading}>Status</h2>
            <PlainSelect aria-label="Status" value={status} onChange={setStatus} options={productStatuses} />
            <p className="text-[12px] text-[#7a7772]">{productStatuses.find((entry) => entry.value === status).hint}</p>
          </section>

          <section role="radiogroup" aria-labelledby="product-store-heading" className={sideSection}>
            <h2 id="product-store-heading" className={sideHeading}>
              Store
            </h2>
            {stores.map((entry) => (
              <label key={entry.id} className="flex cursor-pointer items-center gap-2.5 self-start">
                <input type="radio" name="product-store" checked={storeId === entry.id} onChange={() => changeStore(entry.id)} className="peer sr-only" />
                <img src={storeId === entry.id ? radioOn : radioOff} alt="" className="rounded-full peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand" />
                <span className={`text-[14px] ${storeId === entry.id ? 'font-semibold text-[#1f1d1a]' : 'font-medium text-[#5b5853]'}`}>{entry.name}</span>
              </label>
            ))}
          </section>

          <section className={sideSection}>
            <h2 className={sideHeading}>Organisation</h2>
            <SelectField label="Category" value={category} onChange={setCategory} options={categoryOptions(storeId, separator)} />
            <SelectField label="Brand" value={brand} onChange={setBrand} options={storeCatalogue[storeId].brands} />
          </section>

          <section className={sideSection}>
            <h2 className={sideHeading}>Labels on product card</h2>
            <div className="flex flex-wrap gap-2">
              {productLabels.map((label) => (
                <Chip key={label} selected={labels.includes(label)} onClick={() => setLabels(labels.includes(label) ? labels.filter((item) => item !== label) : [...labels, label])}>
                  {label}
                </Chip>
              ))}
            </div>
          </section>

          <section className={sideSection}>
            <h2 className={sideHeading}>Inventory</h2>
            <Field label="Total stock" readOnly value={`${totalStock.toLocaleString('en-GB')} across ${variants.length} variant${variants.length === 1 ? '' : 's'}`} />
            <Field label="Low stock alert at (units)" inputMode="numeric" value={lowAt} onChange={(event) => setLowAt(event.target.value)} error={errors.lowAt} placeholder="5" />
            <Toggle checked={stopWhenOut} onChange={setStopWhenOut} className="self-start">
              Stop selling when out of stock
            </Toggle>
          </section>
        </div>
      </div>
    </>
  )
}

export default ProductNew

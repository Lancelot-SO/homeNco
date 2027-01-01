import { useCallback, useEffect, useState } from 'react'
import plusIcon from '../../assets/icons/plus-white-16.svg'
import Button from '../../components/Button'
import Checkbox from '../../components/Checkbox'
import Field from '../../components/Field'
import Modal, { ModalActions } from '../../components/Modal'
import PageHeader from '../../components/PageHeader'
import SelectField from '../../components/SelectField'
import StatusPill from '../../components/StatusPill'
import Breadcrumb from '../../components/products/Breadcrumb'
import Thumb from '../../components/products/Thumb'
import { card } from '../../components/styles'
import { table } from '../../components/table'
import { deleteCollection, loadCollections, saveCollection } from '../../data/merchandising'
import { collectionStatuses, collectionTypes } from '../../data/productsMerchandising'
import { useCatalogue } from '../../data/productsStore'
import { useAdmin } from '../../session/admin'

const statusOptions = Object.entries(collectionStatuses).map(([value, status]) => ({ value, label: status.label }))
const blank = { name: '', note: '', type: 'Manual', rule: '', productIds: [], status: 'draft', discount: '' }

// Add or edit one collection or bundle. Deleting asks first, inside the same dialog.
function CollectionModal({ collection, products, onSave, onDelete, onClose }) {
  const [values, setValues] = useState(collection ? { ...collection } : blank)
  const [search, setSearch] = useState('')
  const chosen = values.productIds
  const toggle = (id) => setValues({ ...values, productIds: chosen.includes(id) ? chosen.filter((entry) => entry !== id) : [...chosen, id] })
  const listed = products.filter((product) => product.name.toLowerCase().includes(search.trim().toLowerCase()))
  const [errors, setErrors] = useState({})
  const [confirming, setConfirming] = useState(false)
  const bundle = values.type === 'Bundle'
  const set = (key) => (event) => setValues({ ...values, [key]: event.target ? event.target.value : event })

  const submit = (event) => {
    event.preventDefault()
    const found = {}
    if (!values.name.trim()) found.name = 'Enter a name.'
    if (bundle) {
      const percent = Number(values.discount)
      if (!Number.isInteger(percent) || percent < 1 || percent > 90) found.discount = 'Enter a whole number from 1 to 90.'
      if (chosen.length < 2) found.products = 'A bundle needs at least two products.'
    }
    setErrors(found)
    if (Object.keys(found).length) return
    onSave({ ...values, name: values.name.trim(), note: values.note.trim(), rule: values.rule.trim() || 'Hand-picked' })
  }

  if (confirming)
    return (
      <Modal title={`Delete ${collection.name}?`} subtitle="Banners and menus that use it will stop showing it." onClose={onClose} width="max-w-[480px]">
        <p className="rounded-[12px] bg-[#fcf0ed] p-[14px] text-[13px] text-[#4a4a4a]">The {collection.products} products in it stay in your catalogue.</p>
        <ModalActions>
          <Button variant="secondary" onClick={() => setConfirming(false)}>
            Keep collection
          </Button>
          <Button variant="danger" onClick={onDelete}>
            Delete collection
          </Button>
        </ModalActions>
      </Modal>
    )

  return (
    <Modal title={collection ? `Edit ${collection.name}` : 'New collection'} subtitle="Live collections and bundles have their own page on the shop." onClose={onClose} width="max-w-[520px]">
      <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
        <Field label="Name" value={values.name} onChange={set('name')} error={errors.name} placeholder="Upgrade your kitchen" autoComplete="off" />
        <Field label={bundle ? 'What’s in it, as shoppers read it' : 'Where it shows'} value={values.note} onChange={set('note')} placeholder={bundle ? 'Wok, frying pan, utensil set and stockpot' : 'Homepage banner'} autoComplete="off" />
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField label="Type" value={values.type} onChange={set('type')} options={collectionTypes} />
          <SelectField label="Status" value={values.status} onChange={set('status')} options={statusOptions} />
        </div>
        {bundle && (
          <div className="flex flex-col gap-1.5">
            <Field label="Saving when bought as a set (%)" value={values.discount} onChange={set('discount')} error={errors.discount} inputMode="numeric" placeholder="15" autoComplete="off" />
            <p className="text-[12px] text-[#6b6b6b]">Taken off each item. Shoppers choose the size or colour of each item on the bundle’s page.</p>
          </div>
        )}
        <fieldset className="flex flex-col gap-2">
          <legend className="flex w-full items-center justify-between text-[13px] font-semibold text-[#111]">
            Products
            <span className="font-normal text-[#6b6b6b]">{chosen.length} chosen</span>
          </legend>
          <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} aria-label="Search products" placeholder="Search products" className="rounded-[10px] border border-line bg-white px-3 py-2 text-[13px] text-[#111] outline-none placeholder:text-[#6b6b6b] focus:border-brand" />
          <ul className="flex max-h-[220px] flex-col overflow-y-auto rounded-[12px] border border-line">
            {listed.map((product) => (
              <li key={product.uuid} className="border-b border-line px-3 py-2 last:border-b-0">
                <Checkbox size="sm" checked={chosen.includes(product.uuid)} onChange={() => toggle(product.uuid)}>
                  {product.name}
                </Checkbox>
              </li>
            ))}
            {listed.length === 0 && <li className="px-3 py-3 text-[13px] text-[#6b6b6b]">No products match.</li>}
          </ul>
          {errors.products && <p className="text-[12px] font-medium text-[#b42318]">{errors.products}</p>}
          <p className="text-[12px] text-[#6b6b6b]">The shop shows them in the order you tick them.</p>
        </fieldset>
        <ModalActions>
          {collection ? (
            <Button variant="secondary" className="text-[#b42318]" onClick={() => setConfirming(true)}>
              Delete
            </Button>
          ) : (
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
          )}
          <Button type="submit">{collection ? 'Save changes' : 'Create collection'}</Button>
        </ModalActions>
      </form>
    </Modal>
  )
}

function Collections() {
  const { storeId } = useAdmin()
  const catalogue = useCatalogue()
  const products = catalogue.products.filter((product) => product.storeId === storeId && product.uuid)
  // null until read.
  const [loaded, setRows] = useState(null)
  const [failed, setFailed] = useState('')
  const rows = loaded ?? []

  const show = useCallback((result) => {
    if (result.error) return setFailed('Collections couldn’t be loaded. Check your connection and reload the page.')
    return setRows(result.collections)
  }, [])
  const read = useCallback(() => loadCollections(storeId).then(show), [storeId, show])
  useEffect(() => {
    loadCollections(storeId).then(show)
  }, [storeId, show])
  const stored = async (result, message) => {
    setFailed(result.error ? 'That change couldn’t be saved. Check your connection and try again.' : '')
    setNotice(result.error ? '' : message)
    await read()
  }
  // null, 'new', or the id of the collection being edited.
  const [editing, setEditing] = useState(null)
  const [notice, setNotice] = useState('')
  const current = rows.find((collection) => collection.id === editing)

  const save = (values) => {
    saveCollection(storeId, current, values).then((result) => stored(result, current ? `${values.name} saved.` : `${values.name} created.`))
    setEditing(null)
  }

  return (
    <>
      <Breadcrumb to="/admin/products" parent="Products">
        Collections
      </Breadcrumb>
      <PageHeader
        title="Collections & bundles"
        actions={
          <Button icon={plusIcon} onClick={() => setEditing('new')}>
            New collection
          </Button>
        }
      >
        Groups used on the homepage banners and bundle deals.
      </PageHeader>
      <p role="status" className={notice ? '-my-2 text-[13px] font-medium text-[#027a48]' : 'sr-only'}>
        {notice}
      </p>
      {failed && (
        <p role="alert" className="-my-2 text-[13px] font-medium text-[#b42318]">
          {failed}
        </p>
      )}
      <div className={`${card} overflow-hidden`}>
        <div className="relative overflow-x-auto">
          <table className={`${table.table} min-w-[960px]`}>
            <colgroup>
              <col className="w-[76px]" />
              <col />
              <col className="w-[136px]" />
              <col className="w-[296px]" />
              <col className="w-[106px]" />
              <col className="w-[126px]" />
              <col className="w-[90px]" />
            </colgroup>
            <thead>
              <tr className={table.headRow}>
                <th scope="col" className="pl-5">
                  <span className="sr-only">Picture</span>
                </th>
                <th scope="col" className={`${table.headCell} pr-4`}>Name</th>
                <th scope="col" className={`${table.headCell} pr-4`}>Type</th>
                <th scope="col" className={`${table.headCell} pr-4`}>Rule</th>
                <th scope="col" className={`${table.headCell} pr-4 text-right`}>Products</th>
                <th scope="col" className={`${table.headCell} pr-4`}>Status</th>
                <th scope="col" className="pr-5">
                  <span className="sr-only">Edit</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((collection) => {
                const status = collectionStatuses[collection.status]
                return (
                  <tr key={collection.id} className={`${table.row} last:border-b-0`}>
                    <td className="py-[14px] pl-5">
                      <Thumb />
                    </td>
                    <td className="py-[14px] pr-4">
                      <div className="flex min-w-0 flex-col gap-0.5">
                        <span className={table.title}>{collection.name}</span>
                        {collection.note && <span className={table.sub}>{collection.note}</span>}
                      </div>
                    </td>
                    <td className={`${table.cell} pr-4`}>{collection.type}</td>
                    <td className={`${table.cell} truncate pr-4`}>{collection.rule}</td>
                    <td className={`${table.cell} pr-4 text-right`}>{collection.products}</td>
                    <td className="py-[14px] pr-4">
                      <StatusPill tone={status.tone}>{status.label}</StatusPill>
                    </td>
                    <td className="py-[14px] pr-5">
                      <Button variant="secondary" size={null} className="px-3 py-2 text-[13px]" onClick={() => setEditing(collection.id)} aria-label={`Edit ${collection.name}`}>
                        Edit
                      </Button>
                    </td>
                  </tr>
                )
              })}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-[14px] text-[#5b5853]">
                    {loaded ? 'No collections yet.' : 'Loading…'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      {editing && (editing === 'new' || current) && (
        <CollectionModal
          products={products}
          key={editing}
          collection={current}
          onClose={() => setEditing(null)}
          onSave={save}
          onDelete={() => {
            deleteCollection(current.id).then((result) => stored(result, `${current.name} deleted.`))
            setEditing(null)
          }}
        />
      )}
    </>
  )
}

export default Collections

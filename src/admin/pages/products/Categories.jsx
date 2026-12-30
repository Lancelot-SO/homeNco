import { useState } from 'react'
import plusIcon from '../../assets/icons/plus-white-16.svg'
import gripIcon from '../../assets/products/grip-16.svg'
import Button from '../../components/Button'
import Field from '../../components/Field'
import Modal, { ModalActions } from '../../components/Modal'
import PageHeader from '../../components/PageHeader'
import StatusPill from '../../components/StatusPill'
import Toggle from '../../components/Toggle'
import Breadcrumb from '../../components/products/Breadcrumb'
import PillTabs from '../../components/products/PillTabs'
import { card, focusRing } from '../../components/styles'
import { table } from '../../components/table'
import { slugify } from '../../data/products'
import { categoriesByStore } from '../../data/productsMerchandising'
import { stores } from '../../data/stores'
import { useAdmin } from '../../session/admin'

const editButton = 'px-3 py-2 text-[13px]'

// Add or edit one category. Deleting asks first, inside the same dialog.
function CategoryModal({ category, storeName, taken, onSave, onDelete, onClose }) {
  const [name, setName] = useState(category?.name ?? '')
  const [sub, setSub] = useState(category?.sub ?? '')
  const [visible, setVisible] = useState(category?.visible ?? true)
  const [error, setError] = useState('')
  const [confirming, setConfirming] = useState(false)

  const submit = (event) => {
    event.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return setError('Enter a category name.')
    if (taken.some((entry) => entry.toLowerCase() === trimmed.toLowerCase())) return setError('This store already has a category with that name.')
    return onSave({ name: trimmed, sub: sub.trim(), visible })
  }

  if (confirming)
    return (
      <Modal title={`Delete ${category.name}?`} subtitle={`It leaves the ${storeName} Shop menu straight away.`} onClose={onClose} width="max-w-[480px]">
        <p className="rounded-[12px] bg-[#fcf0ed] p-[14px] text-[13px] text-[#4a4a4a]">
          {category.products > 0 ? `Its ${category.products} products stay in your catalogue, without a category until you move them.` : 'No products are in this category.'}
        </p>
        <ModalActions>
          <Button variant="secondary" onClick={() => setConfirming(false)}>
            Keep category
          </Button>
          <Button variant="danger" onClick={onDelete}>
            Delete category
          </Button>
        </ModalActions>
      </Modal>
    )

  return (
    <Modal title={category ? `Edit ${category.name}` : 'Add category'} subtitle={`Shown in the ${storeName} Shop menu.`} onClose={onClose} width="max-w-[480px]">
      <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
        <Field label="Category name" value={name} onChange={(event) => setName(event.target.value)} error={error} placeholder="Cookware" autoComplete="off" />
        <Field label="Sub-categories, separated by commas" value={sub} onChange={(event) => setSub(event.target.value)} placeholder="Woks, Frying pans, Stockpots" autoComplete="off" />
        <Toggle checked={visible} onChange={setVisible} description="Hidden categories stay here but leave the Shop menu" className="self-start">
          Visible to shoppers
        </Toggle>
        <ModalActions>
          {category ? (
            <Button variant="secondary" className="text-[#b42318]" onClick={() => setConfirming(true)}>
              Delete
            </Button>
          ) : (
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
          )}
          <Button type="submit">{category ? 'Save changes' : 'Add category'}</Button>
        </ModalActions>
      </form>
    </Modal>
  )
}

function Categories() {
  const { store } = useAdmin()
  const [storeId, setStoreId] = useState(store.id)
  const [byStore, setByStore] = useState(categoriesByStore)
  // null, 'new', or the id of the category being edited.
  const [editing, setEditing] = useState(null)
  const [dragged, setDragged] = useState(null)
  const [notice, setNotice] = useState('')

  const rows = byStore[storeId]
  const storeName = stores.find((entry) => entry.id === storeId).name
  const setRows = (next) => setByStore({ ...byStore, [storeId]: next })
  const current = rows.find((category) => category.id === editing)

  const move = (id, to) => {
    const from = rows.findIndex((category) => category.id === id)
    if (to < 0 || to >= rows.length || to === from) return
    const next = rows.filter((category) => category.id !== id)
    next.splice(to, 0, rows[from])
    setRows(next)
    setNotice(`${rows[from].name} moved to position ${to + 1} of ${rows.length}.`)
  }
  const save = (values) => {
    if (current) setRows(rows.map((category) => (category.id === current.id ? { ...category, ...values } : category)))
    else setRows([...rows, { id: `${slugify(values.name)}-${rows.length}`, products: 0, ...values }])
    setNotice(current ? `${values.name} saved.` : `${values.name} added to the ${storeName} menu.`)
    setEditing(null)
  }

  return (
    <>
      <Breadcrumb to="/admin/products" parent="Products">
        Categories
      </Breadcrumb>
      <PageHeader
        title="Categories"
        actions={
          <Button icon={plusIcon} onClick={() => setEditing('new')}>
            Add category
          </Button>
        }
      >
        Organise what customers see in the Shop menu. Drag to reorder.
      </PageHeader>
      <PillTabs label="Store" active={storeId} onChange={setStoreId} tabs={stores.map((entry) => ({ id: entry.id, label: entry.name }))} />
      <p role="status" className={notice ? '-my-2 text-[13px] font-medium text-[#027a48]' : 'sr-only'}>
        {notice}
      </p>
      <div className={`${card} overflow-hidden`}>
        <div className="relative overflow-x-auto">
          <table className={`${table.table} min-w-[860px]`}>
            <colgroup>
              <col className="w-[56px]" />
              <col />
              <col />
              <col className="w-[106px]" />
              <col className="w-[126px]" />
              <col className="w-[100px]" />
            </colgroup>
            <thead>
              <tr className={table.headRow}>
                <th scope="col" className="pl-5">
                  <span className="sr-only">Reorder</span>
                </th>
                <th scope="col" className={`${table.headCell} pr-4`}>Category</th>
                <th scope="col" className={`${table.headCell} pr-4`}>Sub-categories</th>
                <th scope="col" className={`${table.headCell} pr-4 text-right`}>Products</th>
                <th scope="col" className={`${table.headCell} pr-4`}>Status</th>
                <th scope="col" className="pr-5">
                  <span className="sr-only">Edit</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((category, index) => (
                <tr
                  key={category.id}
                  onDragOver={(event) => dragged && event.preventDefault()}
                  onDrop={() => {
                    move(dragged, index)
                    setDragged(null)
                  }}
                  className={`${table.row} last:border-b-0 ${dragged === category.id ? 'opacity-50' : ''}`}
                >
                  <td className="py-[14px] pl-5">
                    <button
                      type="button"
                      draggable
                      onDragStart={(event) => {
                        event.dataTransfer.effectAllowed = 'move'
                        setDragged(category.id)
                      }}
                      onDragEnd={() => setDragged(null)}
                      onKeyDown={(event) => {
                        if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return
                        event.preventDefault()
                        move(category.id, index + (event.key === 'ArrowUp' ? -1 : 1))
                      }}
                      aria-label={`Reorder ${category.name}: drag, or press the up and down arrow keys`}
                      className={`flex cursor-grab rounded-[4px] active:cursor-grabbing ${focusRing}`}
                    >
                      <img src={gripIcon} alt="" draggable={false} />
                    </button>
                  </td>
                  <td className={`${table.cell} truncate pr-4 font-medium`}>{category.name}</td>
                  <td className={`${table.cell} truncate pr-4`}>{category.sub || '—'}</td>
                  <td className={`${table.cell} pr-4 text-right`}>{category.products}</td>
                  <td className="py-[14px] pr-4">
                    <StatusPill tone={category.visible ? 'success' : 'neutral'}>{category.visible ? 'Visible' : 'Hidden'}</StatusPill>
                  </td>
                  <td className="py-[14px] pr-5">
                    <Button variant="secondary" size={null} className={editButton} onClick={() => setEditing(category.id)} aria-label={`Edit ${category.name}`}>
                      Edit
                    </Button>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-[14px] text-[#5b5853]">
                    {storeName} has no categories yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      {editing && (editing === 'new' || current) && (
        <CategoryModal
          key={editing}
          category={current}
          storeName={storeName}
          taken={rows.filter((category) => category !== current).map((category) => category.name)}
          onClose={() => setEditing(null)}
          onSave={save}
          onDelete={() => {
            setRows(rows.filter((category) => category !== current))
            setNotice(`${current.name} deleted.`)
            setEditing(null)
          }}
        />
      )}
    </>
  )
}

export default Categories

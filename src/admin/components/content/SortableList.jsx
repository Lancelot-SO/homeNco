import { useEffect, useRef, useState } from 'react'
import gripIcon from '../../assets/content/grip-16.svg'
import { focusRing } from '../styles'

// List whose rows can be reordered: drag a row with the pointer, or focus its grip and press the up or
// down arrow. `items` need an `id`; `onReorder(items)` gets the new order; `nameOf(item)` names a row for
// screen readers; `children(item)` renders the row after its grip. `rowClassName` may be a function of the item.
function SortableList({ items, onReorder, label, nameOf, icon = gripIcon, className = '', rowClassName = '', children }) {
  const [dragged, setDragged] = useState(null)
  const [announcement, setAnnouncement] = useState('')
  const grips = useRef(new Map())
  // The grip to focus again once a keyboard move has re-rendered the list (moving a DOM node can drop focus).
  const refocus = useRef(null)

  useEffect(() => {
    if (refocus.current == null) return
    grips.current.get(refocus.current)?.focus()
    refocus.current = null
  })

  const move = (from, to) => {
    const next = [...items]
    next.splice(to, 0, next.splice(from, 1)[0])
    onReorder(next)
  }

  const keyDown = (event, index) => {
    const to = event.key === 'ArrowUp' ? index - 1 : event.key === 'ArrowDown' ? index + 1 : null
    if (to == null) return
    event.preventDefault()
    if (to < 0 || to >= items.length) return
    refocus.current = items[index].id
    move(index, to)
    setAnnouncement(`${nameOf(items[index])} moved to position ${to + 1} of ${items.length}`)
  }

  return (
    <>
      <ul aria-label={label} className={className}>
        {items.map((item, index) => (
          <li
            key={item.id}
            draggable
            onDragStart={(event) => {
              event.dataTransfer.effectAllowed = 'move'
              // Firefox only starts a drag that carries data.
              event.dataTransfer.setData('text/plain', nameOf(item))
              setDragged(item.id)
            }}
            onDragOver={(event) => {
              // Rows from another list (or anything else dragged over) are not ours to place.
              if (dragged == null) return
              event.preventDefault()
              const from = items.findIndex((entry) => entry.id === dragged)
              if (from !== -1 && from !== index) move(from, index)
            }}
            onDrop={(event) => event.preventDefault()}
            onDragEnd={() => setDragged(null)}
            className={`${typeof rowClassName === 'function' ? rowClassName(item) : rowClassName} ${dragged === item.id ? 'opacity-50' : ''}`}
          >
            <button
              type="button"
              ref={(node) => {
                if (node) grips.current.set(item.id, node)
                else grips.current.delete(item.id)
              }}
              aria-label={`Reorder ${nameOf(item)}: position ${index + 1} of ${items.length}. Press the up or down arrow to move it.`}
              onKeyDown={(event) => keyDown(event, index)}
              className={`shrink-0 cursor-grab rounded-[4px] active:cursor-grabbing ${focusRing}`}
            >
              <img src={icon} alt="" draggable={false} />
            </button>
            {children(item)}
          </li>
        ))}
      </ul>
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </>
  )
}

export default SortableList

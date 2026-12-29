import { useId, useState } from 'react'
import { Link } from 'react-router'
import Photo from '../../../shared/components/Photo'
import { formatPrice } from '../data/home'

// One product in a bundle, with a "change" control that swaps its variant.
function BundleItem({ item, option, onSelect }) {
  const [open, setOpen] = useState(false)
  const optionsId = useId()

  return (
    <li className="flex items-center gap-3 lg:gap-[14px] lg:p-3">
      <Photo photo={item.photo} background="bg-[#f5f5f5]" className="size-12 shrink-0 self-start rounded-[10px] lg:size-14" />
      <div className="flex min-w-0 flex-1 flex-col items-start leading-[1.5] lg:gap-[2px]">
        <Link to={`/products/${item.slug}`} className="text-[14px] font-semibold text-[#111] hover:underline lg:text-[15px]">
          {item.name}
        </Link>
        <p className="text-[12px] text-[#6b6b6b]">
          {option.mobileLabel ? (
            <>
              <span className="lg:hidden">{option.mobileLabel}</span>
              <span className="hidden lg:inline">{option.label}</span>
            </>
          ) : (
            option.label
          )}
          {' · '}
          <button
            type="button"
            aria-expanded={open}
            aria-controls={optionsId}
            aria-label={`Change ${item.name} option`}
            onClick={() => setOpen((value) => !value)}
            className="rounded-[4px] hover:text-[#111] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            {open ? 'close' : 'change'}
          </button>
        </p>
        {open && (
          <div id={optionsId} role="radiogroup" aria-label={`${item.name} options`} className="mt-2 flex flex-wrap gap-2">
            {item.options.map((choice) => {
              const selected = choice.id === option.id
              return (
                <button
                  key={choice.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => {
                    onSelect(choice.id)
                    setOpen(false)
                  }}
                  className={`rounded-[10px] border px-3 py-[6px] text-[12px] leading-[1.5] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                    selected ? 'border-[#111] bg-[#111] text-white' : 'border-line bg-white text-[#111] hover:border-[#111]'
                  }`}
                >
                  {choice.label} · {formatPrice(choice.price)}
                </button>
              )
            })}
          </div>
        )}
      </div>
      <p className="hidden shrink-0 text-[14px] leading-[1.5] font-medium whitespace-nowrap text-[#6b6b6b] line-through lg:block">
        <span className="sr-only">Price on its own: </span>
        {formatPrice(option.price)}
      </p>
    </li>
  )
}

export default BundleItem

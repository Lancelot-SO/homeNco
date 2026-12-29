import { useId } from 'react'

// Picker that adds a catalogue product to the comparison.
function CompareAddProduct({ options, onAdd, label = 'Add a product', className = '' }) {
  const id = useId()
  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <label htmlFor={id} className="text-[14px] leading-[1.5] font-semibold text-[#111]">
        {label}
      </label>
      <select
        id={id}
        value=""
        onChange={(event) => event.target.value && onAdd(event.target.value)}
        className="h-[47px] w-full min-w-0 rounded-[10px] border border-line bg-white px-3 text-[14px] text-[#111] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        <option value="">Choose a product…</option>
        {options.map((product) => (
          <option key={product.slug} value={product.slug}>
            {product.name}
          </option>
        ))}
      </select>
    </div>
  )
}

export default CompareAddProduct

// `sm` is the phone order page's tile.
const sizes = { sm: 'size-12 rounded-[8px]', md: 'size-10 rounded-[10px]', lg: 'size-16 rounded-[10px]' }

// A product's photo, or the design's grey tile when it has none.
function ProductThumb({ image, size = 'md' }) {
  return image ? <img src={image} alt="" className={`${sizes[size]} shrink-0 object-cover`} /> : <span aria-hidden="true" className={`${sizes[size]} shrink-0 bg-[#ececea]`} />
}

export default ProductThumb

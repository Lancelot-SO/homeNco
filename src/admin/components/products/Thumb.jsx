// Product photo in a table row, or a grey tile for products that have none yet.
function Thumb({ src, className = 'size-10 rounded-[10px]' }) {
  return src ? <img src={src} alt="" className={`shrink-0 object-cover ${className}`} /> : <span aria-hidden="true" className={`block shrink-0 bg-[#efeeeb] ${className}`} />
}

export default Thumb

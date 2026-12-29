// The design exports each icon at its own size (the stroke stays 1.6px), so the
// mobile and desktop files differ. Icons render at their intrinsic size.
function Icon({ src, mobileSrc, className = '' }) {
  if (!mobileSrc) return <img src={src} alt="" className={`shrink-0 ${className}`} />
  return (
    <>
      <img src={mobileSrc} alt="" className={`shrink-0 lg:hidden ${className}`} />
      <img src={src} alt="" className={`hidden shrink-0 lg:block ${className}`} />
    </>
  )
}

export default Icon

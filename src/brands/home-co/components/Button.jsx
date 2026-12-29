import { Link } from 'react-router'

const base =
  'inline-flex items-center justify-center gap-2 rounded-[10px] bg-brand font-semibold text-white transition-colors hover:bg-[#5a2410] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

function ButtonLink({ to, className = '', children }) {
  return (
    <Link to={to} className={`${base} ${className}`}>
      {children}
    </Link>
  )
}

export default ButtonLink

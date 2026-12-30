import { Link } from 'react-router'
import arrowLeft from '../../assets/icons/arrow-left-14.svg'
import { focusRing } from '../styles'

// "← Products / Add product" above a page that sits under a list. Phones have the back arrow of the top bar instead.
function Breadcrumb({ to, parent, children }) {
  return (
    <nav aria-label="Breadcrumb" className="hidden items-center gap-2 text-[13px] lg:flex">
      <Link to={to} className={`flex items-center gap-2 rounded-[4px] font-medium text-[#5b5853] hover:text-[#1f1d1a] ${focusRing}`}>
        <img src={arrowLeft} alt="" />
        {parent}
      </Link>
      <span aria-hidden="true" className="text-[#7a7772]">
        /
      </span>
      <span aria-current="page" className="font-medium text-[#1f1d1a]">
        {children}
      </span>
    </nav>
  )
}

export default Breadcrumb

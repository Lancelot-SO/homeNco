import { Link } from 'react-router'
import { menuPromo, shopMenu } from '../data/search'

const linkClass = 'text-[14px] leading-[normal] text-[#4a4a4a] hover:text-brand'

// Desktop mega menu that drops down from the header's "Shop" item.
function ShopMenu({ id }) {
  return (
    <div id={id} className="absolute inset-x-0 top-full hidden border-t border-line bg-white lg:block">
      <div className="mx-auto flex max-w-[1728px] items-start justify-between gap-6 px-10 pt-9 pb-10 2xl:px-14">
        {shopMenu.map((column) => (
          <ul key={column.name} className="flex flex-col items-start gap-3 whitespace-nowrap">
            <li>
              <Link to={column.to} className="text-[15px] leading-[normal] font-semibold text-[#111] hover:text-brand">
                {column.name}
              </Link>
            </li>
            {column.links.map((link) => (
              <li key={link.label} className="flex">
                <Link to={link.to} className={linkClass}>
                  {link.label}
                </Link>
              </li>
            ))}
            <li className="flex">
              <Link to={column.to} aria-label={`Shop all ${column.name}`} className="text-[14px] leading-[normal] font-semibold text-[#111] hover:text-brand">
                Shop all
              </Link>
            </li>
          </ul>
        ))}

        <Link to={menuPromo.to} className="relative hidden h-[300px] w-[280px] shrink-0 flex-col justify-end overflow-hidden rounded-[14px] p-5 xl:flex">
          <img src={menuPromo.image} alt="" className="absolute inset-0 size-full object-cover" />
          <span className="relative flex flex-col gap-0.5 rounded-[14px] border border-line bg-white p-[14px] leading-[normal] whitespace-nowrap">
            <span className="text-[12px] font-medium text-sale">{menuPromo.label}</span>
            <span className="text-[15px] font-semibold text-[#111]">{menuPromo.title}</span>
          </span>
        </Link>
      </div>
    </div>
  )
}

export default ShopMenu

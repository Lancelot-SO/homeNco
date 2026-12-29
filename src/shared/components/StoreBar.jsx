import { Link } from 'react-router'
import { brands, upcoming } from '../../brands/brands'

// Brand switcher shown on every store. `current` is the id of the brand being viewed.
function StoreBar({ current }) {
  return (
    <div className="bg-[#f6f5f2]">
      <div className="mx-auto flex max-w-[1728px] items-center gap-4 overflow-x-auto px-4 py-2 whitespace-nowrap lg:gap-7 lg:px-10 lg:py-[9px] 2xl:px-[72px]">
        <p className="hidden text-[12px] font-medium text-muted lg:block">Our stores</p>
        {[...brands, upcoming].map((brand) => {
          const active = brand.id === current
          return (
            <Link key={brand.name} to={brand.path} aria-current={active ? 'page' : undefined} className="flex items-center gap-1.5 hover:underline">
              <span className={`text-[12px] lg:text-[13px] ${active ? 'font-bold text-brand' : 'font-semibold text-ink'}`}>{brand.name}</span>
              <span className="hidden text-[12px] text-muted lg:inline">{brand.tagline}</span>
            </Link>
          )
        })}
      </div>
    </div>
  )
}

export default StoreBar

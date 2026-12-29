import { useState } from 'react'
import { Link } from 'react-router'
import heartOutline from '../assets/icons/heart.svg'
import heartOutlineMobile from '../assets/icons/heart-14.svg'
import cardIcon from '../assets/icons/product-card-white-18.svg'
import chevronUp from '../assets/icons/product-chevron-up-12.svg'
import clockIcon from '../assets/icons/product-clock-white-18.svg'
import heartFilled from '../assets/icons/product-heart-filled-17.svg'
import clockIconMobile from '../assets/icons/product-m-clock-white-15.svg'
import heartFilledMobile from '../assets/icons/product-m-heart-filled-14.svg'
import truckIconMobile from '../assets/icons/product-m-truck-white-15.svg'
import packageIcon from '../assets/icons/product-package-white-18.svg'
import truckIcon from '../assets/icons/product-truck-white-18.svg'
import Icon from '../../../shared/components/Icon'

const shippingIcons = { card: cardIcon, package: packageIcon, clock: clockIcon, truck: truckIcon }
const deliveryIcons = { clock: clockIconMobile, truck: truckIconMobile }

const optionLabel = 'text-[14px] leading-[1.4] font-medium whitespace-nowrap text-[#1f1d1a]'
const optionGroup = 'flex items-center lg:flex-col lg:items-start lg:gap-3'

// Collapsible block used for the desktop Description and Shipping sections.
function Accordion({ id, title, className = '', children }) {
  const [open, setOpen] = useState(true)
  return (
    <div className={`flex-col ${className}`}>
      <h2>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((value) => !value)}
          className="flex w-full items-start justify-between text-left text-[15px] leading-[1.35] font-semibold text-[#1f1d1a]"
        >
          {title}
          <Icon src={chevronUp} className={`transition-transform ${open ? '' : 'rotate-180'}`} />
        </button>
      </h2>
      <div id={id} hidden={!open}>
        {children}
      </div>
    </div>
  )
}

// Title, rating, options, description and shipping card of the product detail page.
function ProductInfo({ product, detail, wished, onToggleWish, colour, onColour, size, onSize }) {
  const outOfStock = !product.inStock
  const reviewCount = product.reviews.toLocaleString('en-US')

  return (
    <section aria-label="Product details" className="flex flex-col gap-[14px] rounded-xl border border-line bg-white p-[18px] lg:gap-5 lg:px-7 lg:py-[26px]">
      <div className={`flex items-start justify-between gap-3 ${outOfStock ? 'lg:items-end' : 'lg:items-center'}`}>
        <div className="flex min-w-0 flex-col items-start gap-2 lg:gap-5">
          {outOfStock && (
            <p className="rounded-[10px] bg-[#fcf0ed] px-3 py-2 text-[12px] leading-[1.5] font-semibold text-sale lg:px-[14px] lg:py-2.5 lg:text-[13px]">
              <span className="lg:hidden">{detail.stockNoteShort}</span>
              <span className="hidden lg:inline">{detail.stockNote}</span>
            </p>
          )}
          <h1 className="text-[26px] leading-[1.02] font-semibold tracking-[-0.02em] text-[#1f1d1a] lg:text-[36px] lg:tracking-[-0.03em]">{product.name}</h1>
        </div>
        <button
          type="button"
          aria-label={`Save ${product.name} to wishlist`}
          aria-pressed={wished}
          onClick={onToggleWish}
          className="flex size-[38px] shrink-0 items-center justify-center rounded-full bg-white transition-colors hover:bg-[#f6f5f2] lg:size-11 lg:border lg:border-line"
        >
          {wished ? <Icon src={heartFilled} mobileSrc={heartFilledMobile} /> : <Icon src={heartOutline} mobileSrc={heartOutlineMobile} />}
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <p className="text-[13px] leading-[1.45] whitespace-pre text-[#5b5853] lg:hidden">
          <span aria-hidden>★ </span>
          <span className="sr-only">Rated </span>
          {product.rating}  ({reviewCount}){detail.sold ? `  ·  ${detail.sold} sold` : ''}
        </p>
        <p className="hidden items-center gap-1.5 whitespace-nowrap lg:flex">
          <span className="text-[14px] leading-none font-bold text-star" aria-hidden>★</span>
          <span className="text-[14px] leading-[1.4] font-medium text-[#1f1d1a]">
            <span className="sr-only">Rated </span>
            {product.rating}
          </span>
          <span className="text-[13px] leading-[1.45] whitespace-pre text-[#5b5853]">({reviewCount})  {detail.ratingNote}</span>
        </p>
        <Link to="/compare" className="text-[13px] leading-[1.45] font-medium text-[#1f1d1a] underline underline-offset-2 hover:text-brand">
          Compare
        </Link>
      </div>

      {(detail.colours.length > 0 || detail.sizes) && (
        <div className="flex flex-col gap-[14px] lg:flex-row lg:gap-12">
          {detail.colours.length > 0 && (
            <div className={`${optionGroup} gap-[14px]`}>
              <p className={optionLabel}>Colour</p>
              <div className="flex items-center gap-4">
                {detail.colours.map((option) => (
                  <button
                    key={option.name}
                    type="button"
                    aria-label={`Colour: ${option.name}`}
                    aria-pressed={colour === option.name}
                    onClick={() => onColour(option.name)}
                    className={`flex flex-col items-center gap-1.5 rounded-md lg:h-[54px] ${colour === option.name ? '' : 'opacity-60 hover:opacity-100'}`}
                  >
                    <span className="relative block size-6 lg:size-7">
                      <Icon src={option.swatch} mobileSrc={option.mobileSwatch} className="absolute -top-0.5 -left-0.5 max-w-none" />
                    </span>
                    <span className="hidden text-[12px] leading-[1.4] whitespace-nowrap text-[#1f1d1a] lg:block">{option.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
          {detail.sizes && (
            <div className={`${optionGroup} gap-2`}>
              <p className={optionLabel}>{detail.sizes.label}</p>
              <div className="flex flex-wrap gap-2">
                {detail.sizes.values.map((value) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={size === value}
                    onClick={() => onSize(value)}
                    className={`rounded-[10px] px-[14px] py-[7px] text-[14px] leading-[1.4] font-medium whitespace-nowrap transition-colors lg:px-4 lg:py-2 ${size === value ? 'bg-brand text-white' : 'bg-white text-[#5b5853] hover:bg-[#f5f5f5]'}`}
                  >
                    {value}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Mobile: the short delivery list. */}
      <ul className="flex flex-col gap-3 rounded-[14px] border border-line bg-white p-[14px] lg:hidden">
        {detail.delivery.map((row) => (
          <li key={row.title} className="flex items-center gap-3">
            <span className="flex size-[34px] shrink-0 items-center justify-center rounded-[10px] bg-brand">
              <img src={deliveryIcons[row.icon]} alt="" />
            </span>
            <span className="flex min-w-0 flex-col gap-px leading-[1.4]">
              <span className="text-[14px] font-medium text-[#1f1d1a]">{row.title}</span>
              <span className="text-[12px] text-[#7a7772]">{row.text}</span>
            </span>
          </li>
        ))}
      </ul>

      {/* Desktop: description and the full shipping card. */}
      <Accordion id="product-description" title="Description" className="hidden gap-2 lg:flex">
        <p className="text-[13px] leading-[1.45] text-[#5b5853]">{detail.description}</p>
      </Accordion>
      <Accordion id="product-shipping" title="Shipping" className="hidden gap-[14px] rounded-[14px] border border-line bg-white px-[18px] pt-4 pb-[18px] lg:flex">
        <dl className="grid grid-cols-2 gap-x-4 gap-y-5">
          {detail.shipping.map((cell) => (
            <div key={cell.label} className="flex min-w-0 items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-brand">
                <Icon src={shippingIcons[cell.icon]} />
              </span>
              <div className="flex min-w-0 flex-col gap-px leading-[1.4]">
                <dt className="text-[12px] text-[#7a7772]">{cell.label}</dt>
                <dd className="text-[14px] font-medium text-[#1f1d1a]">{cell.value}</dd>
              </div>
            </div>
          ))}
        </dl>
      </Accordion>
    </section>
  )
}

export default ProductInfo

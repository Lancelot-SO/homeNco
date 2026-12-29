import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import chatIcon from '../assets/icons/chat-white-18.svg'
import heartIcon from '../assets/icons/heart-15.svg'
import BundleItem from '../components/BundleItem'
import MobilePageBar from '../components/MobilePageBar'
import { bundlePrice, getBundle } from '../data/bundles'
import { formatPrice } from '../data/home'
import { whatsappUrl } from '../data/homeClassic'
import Icon from '../../../shared/components/Icon'
import Photo from '../../../shared/components/Photo'
import { useCart } from '../../../shared/context/cart'

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

function BundleDetails({ bundle }) {
  const { addItem } = useCart()
  const [selection, setSelection] = useState(() => Object.fromEntries(bundle.items.map((item) => [item.slug, item.selected])))
  const [saved, setSaved] = useState(false)
  const [added, setAdded] = useState(false)

  useEffect(() => {
    if (!added) return undefined
    const timer = setTimeout(() => setAdded(false), 2000)
    return () => clearTimeout(timer)
  }, [added])

  const chosen = bundle.items.map((item) => ({ item, option: item.options.find((option) => option.id === selection[item.slug]) }))
  const total = chosen.reduce((sum, { option }) => sum + option.price, 0)
  const price = bundlePrice(total, bundle.discount)
  const percent = Math.round(bundle.discount * 100)

  const orderText = `Hello HOME & CO., I'd like to order the ${bundle.name} (${formatPrice(price)}): ${chosen
    .map(({ item, option }) => `${item.name}, ${option.label}`)
    .join('; ')}.`

  const addBundle = () => {
    addItem(
      { slug: `bundle-${bundle.slug}`, name: bundle.name, price, oldPrice: total, image: chosen[0].item.photo.src, to: `/bundles/${bundle.slug}` },
      { option: chosen.map(({ option }) => option.label).join(' · ') },
    )
    setAdded(true)
  }

  return (
    <>
      <MobilePageBar title="Bundle" />
      <section className="mx-auto flex max-w-[1728px] flex-col px-4 pt-2 pb-10 lg:gap-7 lg:px-14 lg:pt-10 lg:pb-24">
        <nav aria-label="Breadcrumb" className="hidden text-[13px] leading-[1.5] text-[#6b6b6b] lg:block">
          <Link to="/" className="hover:text-[#111] hover:underline">
            Home
          </Link>
          {' / '}
          <Link to="/deals" className="hover:text-[#111] hover:underline">
            Bundles
          </Link>
          {' / '}
          <span aria-current="page">{bundle.breadcrumb}</span>
        </nav>

        <div className="flex flex-col gap-[18px] lg:grid lg:grid-cols-[minmax(0,720fr)_minmax(0,864fr)] lg:items-start lg:gap-8">
          <div className="grid grid-cols-2 gap-[10px] lg:max-w-[700px] lg:gap-4">
            {bundle.items.map((item) => (
              <Photo key={item.slug} photo={item.photo} background="bg-[#f5f5f5]" className="aspect-square rounded-[14px]" />
            ))}
          </div>

          <div className="flex min-w-0 flex-col items-start gap-[18px] lg:gap-4">
            <p className="rounded-[10px] bg-[#fcf0ed] px-[10px] py-[5px] text-[11px] leading-[1.5] font-semibold text-sale lg:px-3 lg:py-[6px] lg:text-[12px]">
              Bundle · save {percent}%
            </p>
            <h1 className="text-[26px] leading-[1.15] font-semibold tracking-[-0.015em] text-[#111] lg:text-[40px] lg:leading-[1.1] lg:tracking-[-0.02em]">
              {bundle.name}
            </h1>
            <p className="hidden max-w-[560px] text-[16px] leading-[1.5] text-[#4a4a4a] lg:block">{bundle.description}</p>
            <div className="flex flex-wrap items-baseline gap-x-[10px] lg:gap-x-3" aria-live="polite">
              <p className="text-[24px] leading-[1.15] font-bold tracking-[-0.015em] text-[#111] lg:text-[32px] lg:leading-[1.1] lg:tracking-[-0.02em]">
                <span className="sr-only">Bundle price: </span>
                {formatPrice(price)}
              </p>
              <p className="text-[14px] leading-[1.5] text-[#6b6b6b] line-through lg:text-[16px]">
                <span className="sr-only">Bought separately: </span>
                {formatPrice(total)}
              </p>
              <p className="hidden text-[14px] leading-[1.5] font-semibold text-[#027a48] lg:block">You save {formatPrice(total - price)}</p>
            </div>

            <div className="flex w-full flex-col gap-[10px] lg:rounded-[14px] lg:border lg:border-line lg:p-2">
              <h2 className="text-[15px] leading-[1.5] font-semibold text-[#111] lg:sr-only">What’s included</h2>
              <ul className="flex flex-col gap-[10px] lg:gap-0">
                {chosen.map(({ item, option }) => (
                  <BundleItem
                    key={item.slug}
                    item={item}
                    option={option}
                    onSelect={(id) => setSelection((current) => ({ ...current, [item.slug]: id }))}
                  />
                ))}
              </ul>
            </div>

            <div className="flex w-full gap-[10px]">
              <button
                type="button"
                onClick={addBundle}
                className={`min-w-0 flex-1 rounded-[10px] bg-brand px-5 py-4 text-[15px] leading-[normal] font-semibold text-white transition-colors hover:bg-[#5a2410] lg:bg-[#111] lg:px-[22px] lg:py-[13px] lg:text-[14px] lg:leading-[1.5] lg:hover:bg-[#333] ${focusRing}`}
              >
                {added ? 'Bundle added to basket' : 'Add bundle to basket'}
              </button>
              <button
                type="button"
                aria-pressed={saved}
                aria-label={saved ? 'Remove bundle from wishlist' : 'Save bundle to wishlist'}
                onClick={() => setSaved((value) => !value)}
                className={`hidden items-center justify-center rounded-[10px] border px-[22px] transition-colors lg:flex ${
                  saved ? 'border-[#111] bg-[#f5f5f5]' : 'border-line bg-white hover:border-[#111]'
                } ${focusRing}`}
              >
                <Icon src={heartIcon} />
              </button>
            </div>
            <a
              href={`${whatsappUrl}?text=${encodeURIComponent(orderText)}`}
              target="_blank"
              rel="noreferrer"
              className={`flex h-[52px] w-full items-center justify-center gap-[10px] rounded-[10px] bg-[#1daa61] px-5 text-[15px] leading-[normal] font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#178f51] lg:h-[47px] ${focusRing}`}
            >
              <Icon src={chatIcon} />
              Order bundle on WhatsApp
            </a>
            <div className="hidden w-full rounded-[12px] border border-line bg-white p-[14px] lg:block">
              <p className="max-w-[520px] text-[13px] leading-[1.5] font-medium text-[#4a4a4a]">{bundle.delivery}</p>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

// 2.9 Bundle. `/bundles/kitchen-starter` is the bundle the home page links to.
function Bundle() {
  const { slug } = useParams()
  const bundle = getBundle(slug)

  if (!bundle) {
    return (
      <section className="mx-auto flex max-w-[1728px] flex-col items-center gap-4 px-4 py-24 text-center">
        <h1 className="text-[28px] font-bold text-ink">We couldn’t find that bundle</h1>
        <p className="text-[15px] text-body">It may have sold out or been replaced.</p>
        <Link to="/bundles/kitchen-starter" className="rounded-[10px] bg-brand px-6 py-3 text-[15px] font-semibold text-white hover:bg-[#5a2410]">
          See the kitchen starter set
        </Link>
      </section>
    )
  }

  // Keyed so the selected options reset when moving between bundles.
  return <BundleDetails key={bundle.slug} bundle={bundle} />
}

export default Bundle

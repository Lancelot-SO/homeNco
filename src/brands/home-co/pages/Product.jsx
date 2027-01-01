import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import arrowLeft from '../assets/icons/product-arrow-left-14.svg'
import ButtonLink from '../components/Button'
import MobilePageBar from '../components/MobilePageBar'
import { ProductBuyBox, ProductStickyBar } from '../components/ProductBuyBox'
import ProductGallery from '../components/ProductGallery'
import ProductInfo from '../components/ProductInfo'
import ProductNotifyForm from '../components/ProductNotifyForm'
import ProductRecommendations from '../components/ProductRecommendations'
import { useReviews } from '../data/reviews'
import ProductReviewsSummary from '../components/ProductReviewsSummary'
import WriteReviewDialog from '../components/WriteReviewDialog'
import { variantFor } from '../data/catalogue'
import { getProduct, getProductDetail } from '../data/products'
import Icon from '../../../shared/components/Icon'
import { useCart } from '../../../shared/context/cart'
import { useWishlist } from '../../../shared/context/wishlist'

const container = 'mx-auto w-full max-w-[1728px] px-3 lg:px-10 2xl:px-14'

function ProductNotFound() {
  return (
    <div className={`${container} flex flex-col items-center gap-4 py-20 text-center lg:py-28`}>
      <h1 className="text-[26px] leading-[1.1] font-semibold tracking-[-0.02em] text-[#1f1d1a] lg:text-[36px]">We couldn’t find that product</h1>
      <p className="max-w-[420px] text-[14px] leading-[1.5] text-[#5b5853]">It may have been renamed or is no longer in our range.</p>
      <ButtonLink to="/shop" className="px-5 py-3 text-[14px] leading-[normal]">
        Back to the shop
      </ButtonLink>
    </div>
  )
}

function ProductDetail({ product }) {
  const { addItem } = useCart()
  const detail = getProductDetail(product)
  const reviews = useReviews(product)

  const wishlist = useWishlist()
  const wished = wishlist.has(product.slug)
  const [colour, setColour] = useState(detail.colours[0]?.name)
  const [size, setSize] = useState(detail.sizes?.initial ?? detail.sizes?.values[0])
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)
  const [notifyOpen, setNotifyOpen] = useState(false)
  const [notifyKey, setNotifyKey] = useState(0)
  const [reviewOpen, setReviewOpen] = useState(false)
  const addedTimer = useRef(null)

  useEffect(() => () => window.clearTimeout(addedTimer.current), [])

  // The size and colour picked decide the price and whether it can be bought: each combination has its own stock.
  const option = [colour, size].filter(Boolean).join(' · ') || undefined
  const variant = variantFor({ slug: product.slug, option })
  const chosen = variant ? { ...product, price: variant.price, oldPrice: product.oldPrice > variant.price ? product.oldPrice : undefined, inStock: variant.available > 0 } : product

  const addToBasket = () => {
    addItem(chosen, { quantity, option })
    setAdded(true)
    window.clearTimeout(addedTimer.current)
    addedTimer.current = window.setTimeout(() => setAdded(false), 2000)
  }

  // Remounting the form scrolls it back into view when "Notify me" is pressed again on mobile.
  const openNotify = () => {
    setNotifyOpen(true)
    setNotifyKey((key) => key + 1)
  }

  return (
    <>
      <MobilePageBar title={product.category} />
      <div className={`${container} pb-[110px] lg:pb-20`}>
        <nav aria-label="Breadcrumb" className="hidden pt-[18px] lg:flex">
          <ol className="flex items-center rounded-[10px] border border-[#e7e5e1] py-1.5 pr-3 pl-2.5 text-[12px] leading-[1.4] whitespace-pre text-[#5b5853]">
            <li className="flex items-center gap-2">
              <Icon src={arrowLeft} />
              <Link to="/" className="hover:text-brand">
                Home
              </Link>
            </li>
            <li>
              {'  /  '}
              <Link to="/shop" className="hover:text-brand">
                {product.category}
              </Link>
            </li>
            <li aria-current="page">
              {'  /  '}
              {detail.crumb}
            </li>
          </ol>
        </nav>

        <div className="pt-1 lg:pt-4">
          <ProductGallery images={detail.gallery} label={detail.label} name={product.name} dimmed={!chosen.inStock} />
        </div>

        <div className="flex flex-col gap-4 pt-2 lg:grid lg:grid-cols-[650fr_954fr] lg:gap-3 lg:pt-3">
          <ProductInfo
            product={product}
            detail={detail}
            wished={wished}
            onToggleWish={() => wishlist.toggle(product)}
            colour={colour}
            onColour={setColour}
            size={size}
            onSize={setSize}
          />
          <div className="flex min-w-0 flex-col gap-4 lg:gap-3">
            <ProductBuyBox
              product={chosen}
              quantity={quantity}
              onQuantity={setQuantity}
              added={added}
              onAdd={addToBasket}
              notifyOpen={notifyOpen}
              onNotify={() => (notifyOpen ? setNotifyOpen(false) : openNotify())}
            />
            {!chosen.inStock && notifyOpen && <ProductNotifyForm key={notifyKey} product={chosen} restockDate={product.restockDate} />}
            <ProductReviewsSummary product={product} reviews={[...reviews.mine, ...reviews.reviews].slice(0, 3)} total={reviews.summary.total} loading={reviews.loading} onWriteReview={() => setReviewOpen(true)} />
          </div>
        </div>

        <ProductRecommendations products={detail.related} />
      </div>

      <ProductStickyBar product={chosen} added={added} onAdd={addToBasket} onNotify={openNotify} />
      <WriteReviewDialog open={reviewOpen} onClose={() => setReviewOpen(false)} product={product} />
    </>
  )
}

function Product() {
  const { slug } = useParams()
  const product = getProduct(slug)
  if (!product) return <ProductNotFound />
  // Keyed so the selections reset when moving between products.
  return <ProductDetail key={product.slug} product={product} />
}

export default Product

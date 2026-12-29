import arrowWhite13 from '../assets/icons/arrow-right-white-13.svg'
import arrowWhite14 from '../assets/icons/m-arrow-right-white-14.svg'
import ButtonLink from './Button'
import Icon from '../../../shared/components/Icon'
import ProductCard from './ProductCard'
import SectionHeading from './SectionHeading'

function ProductSection({ title, subtitle, mobileSubtitle, actionLabel, actionTo, products }) {
  return (
    <section className="mx-auto flex max-w-[1728px] flex-col gap-[14px] px-4 py-6 lg:gap-7 lg:px-10 lg:py-10 2xl:px-[72px]">
      <SectionHeading
        title={title}
        action={
          <ButtonLink to={actionTo} className="px-[18px] py-2.5 text-[13px] leading-[normal] whitespace-nowrap">
            {actionLabel}
            <Icon src={arrowWhite13} />
          </ButtonLink>
        }
      >
        <p className="text-center text-[13px] leading-[normal] text-muted lg:text-[15px]">
          <span className="lg:hidden">{mobileSubtitle}</span>
          <span className="hidden lg:inline">{subtitle}</span>
        </p>
      </SectionHeading>

      <div className="grid grid-cols-2 gap-x-2.5 gap-y-[14px] md:grid-cols-3 lg:gap-[18px] xl:grid-cols-6">
        {products.map((product) => (
          <ProductCard key={product.slug} product={product} />
        ))}
      </div>

      <ButtonLink to={actionTo} className="w-full py-[13px] text-[14px] leading-[normal] lg:hidden">
        {actionLabel}
        <Icon src={arrowWhite14} />
      </ButtonLink>
    </section>
  )
}

export default ProductSection

import ButtonLink from './Button'

// Shown on the checkout routes when there is nothing in the basket to check out.
function CheckoutEmpty() {
  return (
    <section className="mx-auto flex max-w-[1728px] flex-col items-center gap-4 px-4 py-20 text-center lg:py-28">
      <h1 className="text-[24px] leading-[1.15] font-semibold tracking-[-0.015em] text-[#111] lg:text-[36px] lg:leading-[1.1]">Your basket is empty</h1>
      <p className="text-[14px] leading-[1.5] text-[#4a4a4a] lg:text-[15px]">Add something to your basket before checking out.</p>
      <ButtonLink to="/cart" className="px-[22px] py-[13px] text-[14px]">
        Go to basket
      </ButtonLink>
    </section>
  )
}

export default CheckoutEmpty

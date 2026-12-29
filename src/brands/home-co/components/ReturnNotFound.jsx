import ButtonLink from './Button'

// Shown when a return page is opened for an order or return that doesn't exist.
function ReturnNotFound({ title, text }) {
  return (
    <section className="flex flex-col items-center gap-4 px-4 py-24 text-center">
      <h1 className="text-[28px] leading-[1.2] font-semibold text-[#111]">{title}</h1>
      <p className="text-[15px] leading-[1.5] text-[#6b6b6b]">{text}</p>
      <ButtonLink to="/orders" className="px-[22px] py-[13px] text-[14px] leading-[1.5]">
        Go to your orders
      </ButtonLink>
    </section>
  )
}

export default ReturnNotFound

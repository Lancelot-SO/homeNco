// Button styles shared by the overlays: the mobile sheet size at base, the desktop modal size from `lg`.
const button =
  'inline-flex items-center justify-center rounded-[10px] px-5 py-4 text-[15px] leading-[normal] font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:px-[22px] lg:py-[13px] lg:text-[14px] lg:leading-[1.5]'

export const primaryButton = `${button} bg-brand text-white hover:bg-[#5a2410]`
export const secondaryButton = `${button} border border-line bg-white text-[#111] hover:border-[#111]`

export const textButton =
  'rounded-[4px] text-[14px] leading-[1.5] font-semibold hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

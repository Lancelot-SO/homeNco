// Button and link styles for the sign-in screens: the mobile size at base, each desktop frame's size from `lg`.
const button =
  'inline-flex w-full items-center justify-center rounded-[10px] px-5 py-4 text-[15px] leading-[normal] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:opacity-70'

const primary = `${button} bg-brand text-white hover:bg-[#5a2410]`

export const primaryButton = {
  brand: primary,
  ink: `${primary} lg:bg-[#1f1d1a] lg:hover:bg-[#3a3733]`,
  compact: `${primary} lg:bg-[#111] lg:px-[22px] lg:py-3 lg:text-[14px] lg:leading-[1.5] lg:hover:bg-[#333]`,
}

export const secondaryButton = `${button} border border-line bg-white text-[#111] hover:border-[#111] lg:border-[#d2d0cc] lg:py-[14px] lg:text-[14px] lg:text-[#1f1d1a] lg:hover:border-[#1f1d1a]`

export const textLink = 'rounded-[4px] font-semibold hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

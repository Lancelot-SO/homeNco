// Class strings shared by the admin screens.
export const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

const buttonBase = `inline-flex shrink-0 items-center justify-center gap-2 rounded-[10px] font-semibold whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`

// `outline` is the stronger-bordered button the dashboard header and top bar use.
export const buttonVariants = {
  primary: `${buttonBase} bg-brand text-white hover:bg-[#5a2410]`,
  secondary: `${buttonBase} border border-line bg-white text-[#111] hover:bg-[#f6f5f3]`,
  outline: `${buttonBase} border border-[#d2d0cc] bg-white text-[#1f1d1a] hover:bg-[#f6f5f3]`,
  danger: `${buttonBase} bg-[#b42318] text-white hover:bg-[#912018]`,
}

export const buttonSizes = {
  md: 'px-4 py-2.5 text-[13px]',
  sm: 'px-4 py-[7px] text-[13px]',
  // Row actions inside tables.
  xs: 'px-3 py-[7px] text-[12px]',
  // Full-width submit on the sign-in screens.
  block: 'w-full px-4 py-[14px] text-[13px]',
}

export const card = 'rounded-[18px] border border-line bg-white'

export const textLink = `rounded-[4px] font-semibold text-[#111] hover:underline ${focusRing}`

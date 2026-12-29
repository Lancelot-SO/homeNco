// Class names shared by the order history, order detail and cancel-order screens.
const focus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

// Filter and account chips.
const chip = `inline-flex shrink-0 items-start rounded-[10px] px-[14px] py-2 text-[13px] leading-[1.5] font-medium whitespace-nowrap transition-colors lg:px-4 lg:py-[9px] ${focus}`
export const chipOn = `${chip} border border-brand bg-brand text-white`
export const chipOff = `${chip} border border-line bg-white text-[#111] hover:border-[#111]`

// Desktop buttons (14px); `wide` variants are the full-width mobile buttons that shrink to the desktop size from `lg`.
const button = `inline-flex items-center justify-center rounded-[10px] border font-semibold whitespace-nowrap transition-colors ${focus}`
const small = 'px-[22px] py-3 text-[14px] leading-[1.5]'
const wide = 'w-full px-5 py-4 text-[15px] leading-[normal] lg:w-auto lg:px-[22px] lg:py-[13px] lg:text-[14px] lg:leading-[1.5]'
const primary = 'border-brand bg-brand text-white hover:border-[#5a2410] hover:bg-[#5a2410]'
const secondary = 'border-line bg-white text-[#111] hover:border-[#111]'
const danger = 'border-line bg-white text-sale hover:border-sale lg:border-[#f2ccc7]'

export const primaryButton = `${button} ${small} ${primary}`
export const secondaryButton = `${button} ${small} ${secondary}`
export const widePrimaryButton = `${button} ${wide} ${primary}`
export const wideSecondaryButton = `${button} ${wide} ${secondary}`
export const wideDangerButton = `${button} ${wide} ${danger}`

export const textLink = `rounded-[4px] font-semibold text-[#111] hover:underline ${focus}`
export const card = 'rounded-[14px] border border-line'

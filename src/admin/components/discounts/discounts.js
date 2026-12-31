import { createContext, useContext } from 'react'

export const DiscountsContext = createContext(null)

// Discounts shared by the Discounts screens (see DiscountsProvider). They are read from and saved to Supabase.
//   discounts                    newest first; shape in data/discounts.js
//   getDiscount(code)            the discount, or undefined (codes match whatever their case)
//   addDiscount(discount)        puts a new discount at the top
//   updateDiscount(code, patch)  shallow merge, e.g. { on: false }
export function useDiscounts() {
  const discounts = useContext(DiscountsContext)
  if (!discounts) throw new Error('useDiscounts must be used inside <DiscountsProvider>')
  return discounts
}

import { useMemo, useState } from 'react'
import { Outlet } from 'react-router'
import { seedDiscounts } from '../../data/discounts'
import { DiscountsContext } from './discounts'

const sameCode = (a, b) => a.toLowerCase() === b.toLowerCase()

// Layout route around the Discounts screens, so a discount made or paused on one shows on the others.
function DiscountsProvider() {
  const [discounts, setDiscounts] = useState(seedDiscounts)
  const value = useMemo(
    () => ({
      discounts,
      getDiscount: (code) => discounts.find((entry) => sameCode(entry.code, code)),
      addDiscount: (discount) => setDiscounts((current) => [discount, ...current]),
      updateDiscount: (code, patch) => setDiscounts((current) => current.map((entry) => (sameCode(entry.code, code) ? { ...entry, ...patch } : entry))),
    }),
    [discounts],
  )
  return (
    <DiscountsContext.Provider value={value}>
      <Outlet />
    </DiscountsContext.Provider>
  )
}

export default DiscountsProvider

import { Route } from 'react-router'
import DiscountsProvider from '../components/discounts/DiscountsProvider'
import DiscountDetail from '../pages/discounts/DiscountDetail'
import DiscountEditor from '../pages/discounts/DiscountEditor'
import Discounts from '../pages/discounts/Discounts'
import Referrals from '../pages/discounts/Referrals'

// Routes for the admin's Discounts screens, relative to /admin. Rendered inside the admin layout, behind the sign-in gate.
export const discountsRoutes = (
  <Route element={<DiscountsProvider />}>
    <Route path="discounts" element={<Discounts />} />
    <Route path="discounts/new" element={<DiscountEditor />} />
    <Route path="discounts/referrals" element={<Referrals />} />
    <Route path="discounts/:code" element={<DiscountDetail />} />
    <Route path="discounts/:code/edit" element={<DiscountEditor />} />
  </Route>
)

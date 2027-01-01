import { Navigate, Route } from 'react-router'
import AccountGate from './account/AccountGate'
import About from './pages/About'
import Contact from './pages/Contact'
import Faqs from './pages/Faqs'
import DeliveryInfo from './pages/DeliveryInfo'
import ReturnsInfo from './pages/ReturnsInfo'
import PrivacyPolicy from './pages/PrivacyPolicy'
import Terms from './pages/Terms'
import NotFound from './pages/NotFound'
import AccountProvider from './account/AccountProvider'
import CheckoutProvider from './checkout/CheckoutProvider'
import SignIn from './pages/SignIn'
import Register from './pages/Register'
import ForgotPassword from './pages/ForgotPassword'
import NewPassword from './pages/NewPassword'
import Account from './pages/Account'
import Wishlist from './pages/Wishlist'
import Addresses from './pages/Addresses'
import AddressForm from './pages/AddressForm'
import AccountSettings from './pages/AccountSettings'
import SavedPayments from './pages/SavedPayments'
import ReferFriend from './pages/ReferFriend'
import CheckoutLayout from './components/CheckoutLayout'
import DeliverySettingsSync from './components/DeliverySettingsSync'
import Layout from './components/Layout'
import OrdersGate from './orders/OrdersGate'
import OrdersProvider from './orders/OrdersProvider'
import Bundle from './pages/Bundle'
import Cart from './pages/Cart'
import Categories from './pages/Categories'
import CategoryListing from './pages/CategoryListing'
import Checkout from './pages/Checkout'
import CheckoutReview from './pages/CheckoutReview'
import CheckoutStart from './pages/CheckoutStart'
import Collection from './pages/Collection'
import ComingSoon from './pages/ComingSoon'
import Compare from './pages/Compare'
import Deals from './pages/Deals'
import Home from './pages/Home'
import NewArrivals from './pages/NewArrivals'
import OrderConfirmation from './pages/OrderConfirmation'
import OrderDetail from './pages/OrderDetail'
import Orders from './pages/Orders'
import PaymentFailed from './pages/PaymentFailed'
import Product from './pages/Product'
import ProductReviews from './pages/ProductReviews'
import ReturnRequest from './pages/ReturnRequest'
import ReturnStatus from './pages/ReturnStatus'
import Search from './pages/Search'
import Shop from './pages/Shop'
import TrackOrder from './pages/TrackOrder'

// HOME & CO. (kitchen & home) is mounted at the site root.
// The checkout steps use their own slim layout; everything else uses the store layout.
export const homeCoRoutes = (
  <Route element={<AccountProvider><CheckoutProvider><OrdersProvider><DeliverySettingsSync /></OrdersProvider></CheckoutProvider></AccountProvider>}>
    <Route path="checkout" element={<CheckoutLayout />}>
      <Route index element={<Checkout />} />
      <Route path="start" element={<CheckoutStart />} />
      <Route path="review" element={<CheckoutReview />} />
    </Route>
    <Route element={<Layout />}>
    <Route index element={<Home />} />
    {/* The earlier homepage design (pages/HomePrevious.jsx) showed sample prices; its address now opens the homepage. */}
    <Route path="home-classic" element={<Navigate to="/" replace />} />
    <Route path="search" element={<Search />} />
    <Route path="deals" element={<Deals />} />
    <Route path="new-arrivals" element={<NewArrivals />} />
    <Route path="categories" element={<Categories />} />
    <Route path="shop" element={<Shop />} />
    <Route path="categories/:slug" element={<CategoryListing />} />
    <Route path="products/:slug" element={<Product />} />
    <Route path="products/:slug/reviews" element={<ProductReviews />} />
    <Route path="cart" element={<Cart />} />
    <Route path="checkout/failed" element={<PaymentFailed />} />
    <Route path="checkout/confirmation" element={<OrderConfirmation />} />
    <Route path="account/sign-in" element={<SignIn />} />
    <Route path="account/register" element={<Register />} />
    <Route path="account/forgot-password" element={<ForgotPassword />} />
    <Route path="account/new-password" element={<NewPassword />} />
    {/* WhatsApp codes are not connected yet. */}
    <Route path="account/whatsapp-code" element={<Navigate to="/account/sign-in" replace />} />
    <Route element={<AccountGate />}>
      <Route path="account" element={<Account />} />
      <Route path="account/addresses" element={<Addresses />} />
      <Route path="account/addresses/new" element={<AddressForm />} />
      <Route path="account/addresses/:id/edit" element={<AddressForm />} />
      <Route path="account/payments" element={<SavedPayments />} />
      <Route path="account/settings" element={<AccountSettings />} />
      <Route path="account/refer" element={<ReferFriend />} />
      <Route element={<OrdersGate />}>
        <Route path="orders" element={<Orders />} />
        <Route path="orders/:id" element={<OrderDetail />} />
        <Route path="orders/:id/return" element={<ReturnRequest />} />
        <Route path="returns/:id" element={<ReturnStatus />} />
      </Route>
    </Route>
    <Route path="wishlist" element={<Wishlist />} />
    <Route path="about" element={<About />} />
    <Route path="contact" element={<Contact />} />
    <Route path="faqs" element={<Faqs />} />
    <Route path="delivery" element={<DeliveryInfo />} />
    <Route path="returns" element={<ReturnsInfo />} />
    <Route path="privacy" element={<PrivacyPolicy />} />
    <Route path="terms" element={<Terms />} />
    <Route path="track-order" element={<TrackOrder />} />
    <Route path="compare" element={<Compare />} />
    <Route path="bundles/:slug" element={<Bundle />} />
    <Route path="collections/:slug" element={<Collection />} />
    <Route path="coming-soon" element={<ComingSoon />} />
    <Route path="*" element={<NotFound />} />
    </Route>
  </Route>
)

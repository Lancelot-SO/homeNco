import { Outlet, Route } from 'react-router'
import CheckoutProvider from './checkout/CheckoutProvider'
import CheckoutLayout from './components/CheckoutLayout'
import Layout from './components/Layout'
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
import HomePrevious from './pages/HomePrevious'
import NewArrivals from './pages/NewArrivals'
import NotBuilt from './pages/NotBuilt'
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
  <Route element={<CheckoutProvider><OrdersProvider><Outlet /></OrdersProvider></CheckoutProvider>}>
    <Route path="checkout" element={<CheckoutLayout />}>
      <Route index element={<Checkout />} />
      <Route path="start" element={<CheckoutStart />} />
      <Route path="review" element={<CheckoutReview />} />
    </Route>
    <Route element={<Layout />}>
    <Route index element={<Home />} />
    <Route path="home-classic" element={<HomePrevious />} />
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
    <Route path="track-order" element={<TrackOrder />} />
    <Route path="orders" element={<Orders />} />
    <Route path="orders/:id" element={<OrderDetail />} />
    <Route path="orders/:id/return" element={<ReturnRequest />} />
    <Route path="returns/:id" element={<ReturnStatus />} />
    <Route path="compare" element={<Compare />} />
    <Route path="bundles/:slug" element={<Bundle />} />
    <Route path="collections/:slug" element={<Collection />} />
    <Route path="coming-soon" element={<ComingSoon />} />
    <Route path="*" element={<NotBuilt />} />
    </Route>
  </Route>
)

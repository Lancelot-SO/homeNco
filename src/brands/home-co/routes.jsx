import { Route } from 'react-router'
import Layout from './components/Layout'
import Bundle from './pages/Bundle'
import Categories from './pages/Categories'
import CategoryListing from './pages/CategoryListing'
import Collection from './pages/Collection'
import ComingSoon from './pages/ComingSoon'
import Compare from './pages/Compare'
import Deals from './pages/Deals'
import Home from './pages/Home'
import HomePrevious from './pages/HomePrevious'
import NewArrivals from './pages/NewArrivals'
import NotBuilt from './pages/NotBuilt'
import Product from './pages/Product'
import ProductReviews from './pages/ProductReviews'
import Search from './pages/Search'
import Shop from './pages/Shop'

// HOME & CO. (kitchen & home) is mounted at the site root.
export const homeCoRoutes = (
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
    <Route path="compare" element={<Compare />} />
    <Route path="bundles/:slug" element={<Bundle />} />
    <Route path="collections/:slug" element={<Collection />} />
    <Route path="coming-soon" element={<ComingSoon />} />
    <Route path="*" element={<NotBuilt />} />
  </Route>
)

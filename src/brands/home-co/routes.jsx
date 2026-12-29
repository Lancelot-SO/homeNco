import { Route } from 'react-router'
import Layout from './components/Layout'
import Categories from './pages/Categories'
import Collection from './pages/Collection'
import ComingSoon from './pages/ComingSoon'
import Deals from './pages/Deals'
import Home from './pages/Home'
import HomePrevious from './pages/HomePrevious'
import NewArrivals from './pages/NewArrivals'
import NotBuilt from './pages/NotBuilt'
import Search from './pages/Search'

// HOME & CO. (kitchen & home) is mounted at the site root.
export const homeCoRoutes = (
  <Route element={<Layout />}>
    <Route index element={<Home />} />
    <Route path="home-classic" element={<HomePrevious />} />
    <Route path="search" element={<Search />} />
    <Route path="deals" element={<Deals />} />
    <Route path="new-arrivals" element={<NewArrivals />} />
    <Route path="categories" element={<Categories />} />
    <Route path="collections/:slug" element={<Collection />} />
    <Route path="coming-soon" element={<ComingSoon />} />
    <Route path="*" element={<NotBuilt />} />
  </Route>
)

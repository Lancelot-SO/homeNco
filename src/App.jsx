import { BrowserRouter, Route, Routes } from 'react-router'
import { adminRoutes } from './admin/routes'
import BrandPlaceholder from './brands/BrandPlaceholder'
import { brands } from './brands/brands'
import { homeCoRoutes } from './brands/home-co/routes'
import { seedBasket } from './brands/home-co/data/basket'
import { seedWishlist } from './brands/home-co/data/wishlist'
import CartProvider from './shared/context/CartProvider'
import WishlistProvider from './shared/context/WishlistProvider'

const unbuiltBrands = brands.filter((brand) => brand.id !== 'home-co')

function App() {
  return (
    <CartProvider initialItems={seedBasket}>
      <WishlistProvider initialItems={seedWishlist}>
      <BrowserRouter>
        <Routes>
          {adminRoutes}
          {unbuiltBrands.map((brand) => (
            <Route key={brand.id} path={`${brand.path}/*`} element={<BrandPlaceholder brand={brand} />} />
          ))}
          {homeCoRoutes}
        </Routes>
      </BrowserRouter>
      </WishlistProvider>
    </CartProvider>
  )
}

export default App

import { Route, Routes } from 'react-router'
import BrandPlaceholder from './brands/BrandPlaceholder'
import { brands } from './brands/brands'
import { seedBasket } from './brands/home-co/data/basket'
import { seedWishlist } from './brands/home-co/data/wishlist'
import { homeCoRoutes } from './brands/home-co/routes'
import CartProvider from './shared/context/CartProvider'
import WishlistProvider from './shared/context/WishlistProvider'

const unbuiltBrands = brands.filter((brand) => brand.id !== 'home-co')

// The three storefronts. Loaded by StorefrontGate once the catalogue is in.
function Storefront() {
  return (
    <CartProvider initialItems={seedBasket}>
      <WishlistProvider initialItems={seedWishlist}>
        <Routes>
          {unbuiltBrands.map((brand) => (
            <Route key={brand.id} path={`${brand.path}/*`} element={<BrandPlaceholder brand={brand} />} />
          ))}
          {homeCoRoutes}
        </Routes>
      </WishlistProvider>
    </CartProvider>
  )
}

export default Storefront

import { BrowserRouter, Route, Routes } from 'react-router'
import BrandPlaceholder from './brands/BrandPlaceholder'
import { brands } from './brands/brands'
import { homeCoRoutes } from './brands/home-co/routes'
import { seedBasket } from './brands/home-co/data/basket'
import CartProvider from './shared/context/CartProvider'

const unbuiltBrands = brands.filter((brand) => brand.id !== 'home-co')

function App() {
  return (
    <CartProvider initialItems={seedBasket}>
      <BrowserRouter>
        <Routes>
          {unbuiltBrands.map((brand) => (
            <Route key={brand.id} path={`${brand.path}/*`} element={<BrandPlaceholder brand={brand} />} />
          ))}
          {homeCoRoutes}
        </Routes>
      </BrowserRouter>
    </CartProvider>
  )
}

export default App

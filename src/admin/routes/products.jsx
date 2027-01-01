import { Route } from 'react-router'
import CatalogueGate from '../components/products/CatalogueGate'
import Categories from '../pages/products/Categories'
import Collections from '../pages/products/Collections'
import ProductEdit from '../pages/products/ProductEdit'
import ProductNew from '../pages/products/ProductNew'
import Products from '../pages/products/Products'
import Reviews from '../pages/products/Reviews'

// Routes for the admin's Products screens, relative to /admin. Rendered inside the admin layout, behind the sign-in gate.
export const productsRoutes = (
  <Route element={<CatalogueGate />}>
    <Route path="products" element={<Products />} />
    <Route path="products/new" element={<ProductNew />} />
    <Route path="products/categories" element={<Categories />} />
    <Route path="products/collections" element={<Collections />} />
    <Route path="products/reviews" element={<Reviews />} />
    <Route path="products/:productId" element={<ProductEdit />} />
  </Route>
)

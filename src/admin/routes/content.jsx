import { Route } from 'react-router'
import ContentGate from '../components/content/ContentGate'
import CatalogueGate from '../components/products/CatalogueGate'
import Content from '../pages/content/Content'
import EditBanner from '../pages/content/EditBanner'
import Media from '../pages/content/Media'
import Navigation from '../pages/content/Navigation'
import Pages from '../pages/content/Pages'
import PageTextLoader from '../pages/content/PageTextLoader'
import Seo from '../pages/content/Seo'

// Routes for the admin's Content screens, relative to /admin. Rendered inside the admin layout, behind the sign-in gate.
// They wait for the chosen store's content to be read; the media library also lists the catalogue's photos.
export const contentRoutes = (
  <Route element={<ContentGate />}>
    <Route path="content" element={<Content />} />
    <Route path="content/banners/:id" element={<EditBanner />} />
    <Route path="content/navigation" element={<Navigation />} />
    <Route path="content/pages" element={<Pages />} />
    <Route path="content/pages/:id/text" element={<PageTextLoader />} />
    <Route element={<CatalogueGate />}>
      <Route path="content/media" element={<Media />} />
    </Route>
    <Route path="content/seo" element={<Seo />} />
  </Route>
)

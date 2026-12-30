import { Route } from 'react-router'
import Content from '../pages/content/Content'
import EditBanner from '../pages/content/EditBanner'
import Media from '../pages/content/Media'
import Navigation from '../pages/content/Navigation'
import Pages from '../pages/content/Pages'
import Seo from '../pages/content/Seo'

// Routes for the admin's Content screens, relative to /admin. Rendered inside the admin layout, behind the sign-in gate.
export const contentRoutes = (
  <>
    <Route path="content" element={<Content />} />
    <Route path="content/banners/:id" element={<EditBanner />} />
    <Route path="content/navigation" element={<Navigation />} />
    <Route path="content/pages" element={<Pages />} />
    <Route path="content/media" element={<Media />} />
    <Route path="content/seo" element={<Seo />} />
  </>
)

import { Suspense, lazy } from 'react'
import { loadCatalogue } from '../../../brands/home-co/data/catalogue'

// The wording editor reads the shop's own content files, which are built from the catalogue as they load.
// So it is loaded only when opened, and only once the catalogue is there; loading them with the admin would
// leave the shop's product rows empty.
const PageText = lazy(() => loadCatalogue().then(() => import('./PageText')))

function PageTextLoader() {
  return (
    <Suspense fallback={null}>
      <PageText />
    </Suspense>
  )
}

export default PageTextLoader

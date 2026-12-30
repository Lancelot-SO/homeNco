import { BrowserRouter, Route, Routes } from 'react-router'
import { adminRoutes } from './admin/routes'
import StorefrontGate from './StorefrontGate'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {adminRoutes}
        <Route path="*" element={<StorefrontGate />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App

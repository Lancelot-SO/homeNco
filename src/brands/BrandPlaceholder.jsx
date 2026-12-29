import { Link } from 'react-router'
import StoreBar from '../shared/components/StoreBar'

// Stand-in for a brand whose store has not been built yet.
function BrandPlaceholder({ brand }) {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <StoreBar current={brand.id} />
      <main className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-24 text-center">
        <h1 className="text-[28px] font-bold text-ink">{brand.name}</h1>
        <p className="text-[15px] text-body">{brand.tagline} — this store hasn’t been built yet.</p>
        <Link to="/" className="rounded-[10px] bg-brand px-6 py-3 text-[15px] font-semibold text-white hover:bg-[#5a2410]">
          Back to HOME &amp; CO.
        </Link>
      </main>
    </div>
  )
}

export default BrandPlaceholder

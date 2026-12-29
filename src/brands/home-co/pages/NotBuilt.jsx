import { Link } from 'react-router'

// Placeholder for routes whose pages have not been built yet.
function NotBuilt() {
  return (
    <section className="mx-auto flex max-w-[1728px] flex-col items-center gap-4 px-4 py-24 text-center">
      <h1 className="text-[28px] font-bold text-ink">This page is on its way</h1>
      <p className="text-[15px] text-body">We haven’t built this part of the store yet.</p>
      <Link to="/" className="rounded-[10px] bg-brand px-6 py-3 text-[15px] font-semibold text-white hover:bg-[#5a2410]">
        Back to home
      </Link>
    </section>
  )
}

export default NotBuilt

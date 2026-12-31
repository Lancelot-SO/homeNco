import { useEffect, useState } from 'react'
import { useSiteContent } from '../data/siteContent'

const turnEvery = 5000

// The bar across the top of every page. Its messages are set in the admin (Content → Announcement bar) and take
// turns; with none switched on there is no bar.
function AnnouncementBar() {
  const { announcements } = useSiteContent()
  const [turn, setTurn] = useState(0)
  const count = announcements.length

  useEffect(() => {
    // One message, or a shopper who asked for less motion, stays on the first.
    if (count < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const timer = window.setInterval(() => setTurn((current) => current + 1), turnEvery)
    return () => window.clearInterval(timer)
  }, [count])

  if (!count) return null
  return (
    <p className="bg-brand px-4 py-2 text-center text-[12px] leading-[1.4] font-medium text-white lg:text-[13px]">
      <span key={turn % count} className="inline-block animate-[announcement_0.4s_ease-out]">
        {announcements[turn % count]}
      </span>
    </p>
  )
}

export default AnnouncementBar

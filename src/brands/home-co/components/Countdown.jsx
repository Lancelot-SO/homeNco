import { useEffect, useState } from 'react'

const units = [
  { label: 'Days', mobileLabel: 'Days', seconds: 86400 },
  { label: 'Hours', mobileLabel: 'Hrs', seconds: 3600, wrap: 24 },
  { label: 'Mins', mobileLabel: 'Min', seconds: 60, wrap: 60 },
  { label: 'Secs', mobileLabel: 'Sec', seconds: 1, wrap: 60 },
]

// Live countdown to `end` (a Date). Stops at zero.
function Countdown({ end, label = 'Time left' }) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const left = Math.max(0, Math.floor((end.getTime() - now) / 1000))

  return (
    <div role="timer" aria-label={label} className="flex gap-2 lg:gap-2.5">
      {units.map((unit) => {
        const value = Math.floor(left / unit.seconds) % (unit.wrap ?? Infinity)
        return (
          <div
            key={unit.label}
            className="flex size-14 flex-col items-center justify-center rounded-[10px] bg-white/10 leading-[1.5] whitespace-nowrap lg:size-[72px] lg:gap-0.5 lg:rounded-[14px] lg:bg-white/[0.08]"
          >
            <span className="text-[18px] font-bold text-white tabular-nums lg:text-[24px]">{String(value).padStart(2, '0')}</span>
            <span className="text-[11px] font-medium text-[#b3b3b3]">
              <span className="lg:hidden">{unit.mobileLabel}</span>
              <span className="hidden lg:inline">{unit.label}</span>
            </span>
          </div>
        )
      })}
    </div>
  )
}

export default Countdown

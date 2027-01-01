import { useState } from 'react'
import { formatGhs } from '../../data/reports'

// Drawing size in SVG units; the SVG stretches to the card's width, so only the height is real pixels.
const width = 1000
const height = 200

const points = (values, axisMax) => values.map((value, index) => [(index / (values.length - 1)) * width, height - (value / axisMax) * height])
const line = (values, axisMax) => points(values, axisMax).map(([x, y], index) => `${index ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('')

// Revenue per day as a line over the previous period's dashed line.
// `series` is { labels, current, previous, ticks, max, axis }: one label per point, the few labels printed under the
// chart, the figure the top of the chart stands for, and the labels down its side (top first).
function RevenueChart({ series }) {
  const [active, setActive] = useState(null)
  const { labels, current, previous, ticks, max: axisMax, axis: axisLabels } = series
  const last = labels.length - 1

  const pick = (event) => {
    const box = event.currentTarget.getBoundingClientRect()
    setActive(Math.min(last, Math.max(0, Math.round(((event.clientX - box.left) / box.width) * last))))
  }
  // Arrow keys step through the days when the chart has the focus.
  const keyDown = (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    setActive((index) => Math.min(last, Math.max(0, (index ?? last) + (event.key === 'ArrowRight' ? 1 : -1))))
  }

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex gap-3">
        <div aria-hidden="true" className="flex h-[200px] w-12 shrink-0 flex-col justify-between text-[11px] whitespace-nowrap text-[#7a7772]">
          {axisLabels.map((label) => (
            <span key={label}>{label}</span>
          ))}
        </div>
        <div
          role="img"
          tabIndex={0}
          aria-label={`Revenue per day from ${labels[0]} to ${labels[last]}: ${formatGhs(current[0])} on the first day, ${formatGhs(current[last])} on the last.`}
          onPointerMove={pick}
          onPointerLeave={() => setActive(null)}
          onKeyDown={keyDown}
          onBlur={() => setActive(null)}
          className="relative h-[200px] min-w-0 flex-1 rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
            <path d={`${line(current, axisMax)}L${width} ${height}L0 ${height}Z`} fill="#3d1505" fillOpacity="0.12" />
            <path d={line(previous, axisMax)} fill="none" stroke="#b3b3b3" strokeWidth="2" strokeDasharray="5 5" vectorEffect="non-scaling-stroke" />
            <path d={line(current, axisMax)} fill="none" stroke="#3d1505" strokeWidth="3" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </svg>
          {active != null && (
            <>
              <span style={{ left: `${(active / last) * 100}%` }} className="pointer-events-none absolute inset-y-0 w-px bg-[#1f1d1a]/25" />
              <span style={{ left: `${(active / last) * 100}%`, top: `${100 - (current[active] / axisMax) * 100}%` }} className="pointer-events-none absolute size-2.5 -translate-1/2 rounded-full border-2 border-white bg-brand" />
              <div
                style={active > last / 2 ? { right: `${100 - (active / last) * 100}%` } : { left: `${(active / last) * 100}%` }}
                className="pointer-events-none absolute top-0 z-10 mx-2 flex flex-col gap-0.5 rounded-[10px] border border-[#e7e5e1] bg-white px-3 py-2 text-[12px] whitespace-nowrap text-[#5b5853] shadow-[0_8px_24px_0_#0000001f]"
              >
                <span className="font-semibold text-[#1f1d1a]">{labels[active]}</span>
                <span>
                  This period <span className="font-semibold text-[#1f1d1a]">{formatGhs(current[active])}</span>
                </span>
                <span>
                  Previous period <span className="font-semibold text-[#1f1d1a]">{formatGhs(previous[active])}</span>
                </span>
              </div>
            </>
          )}
        </div>
      </div>
      <div aria-hidden="true" className="flex items-center justify-between pl-[60px] text-[11px] whitespace-nowrap text-[#7a7772]">
        {ticks.map((tick) => (
          <span key={tick}>{tick}</span>
        ))}
      </div>
    </div>
  )
}

export default RevenueChart

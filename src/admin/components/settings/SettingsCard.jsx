import { useId } from 'react'
import { card } from '../styles'

// White card with a title, a one-line summary and an optional `action` on the right of the title.
function SettingsCard({ title, description, action, className = '', children }) {
  const titleId = useId()
  return (
    <section aria-labelledby={titleId} className={`${card} flex flex-col gap-4 p-6 ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <h3 id={titleId} className="text-[16px] font-semibold text-[#111]">
            {title}
          </h3>
          {description && <p className="text-[13px] text-[#4a4a4a]">{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}

export default SettingsCard

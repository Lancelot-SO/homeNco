import PolicyText from './PolicyText'

const body = 'text-[15px] leading-[1.55] text-[#4a4a4a] lg:text-[16px] lg:leading-[1.6] lg:text-[#5b5853]'

// Desktop colours of a card; on mobile every card is the white outlined one.
const tones = {
  plain: 'lg:text-[#1f1d1a]',
  sky: 'lg:rounded-[14px] lg:border-transparent lg:bg-[#7cc3f0] lg:text-[#1f1d1a]',
  ink: 'lg:rounded-[14px] lg:border-transparent lg:bg-[#111] lg:text-white',
  mint: 'lg:rounded-[14px] lg:border-transparent lg:bg-[#8fd9b0] lg:text-[#1f1d1a]',
}

function PolicyCards({ ordered, items }) {
  const List = ordered ? 'ol' : 'ul'
  return (
    <List className="flex w-full flex-col gap-3 lg:mt-0.5 lg:flex-row lg:gap-4">
      {items.map((item) => (
        <li key={item.label} className={`flex flex-col gap-1.5 rounded-[12px] border border-line bg-white p-4 lg:flex-1 lg:gap-2 lg:p-6 ${tones[item.tone ?? 'plain']}`}>
          <p className="text-[12px] leading-[1.55] font-medium text-[#6b6b6b] lg:leading-[normal] lg:font-bold lg:text-inherit">{item.label}</p>
          <h3 className="text-[20px] leading-[1.55] font-semibold text-[#111] lg:text-[24px] lg:leading-[normal] lg:font-medium lg:text-inherit">{item.title}</h3>
          <p className="text-[15px] leading-[1.55] text-[#4a4a4a] lg:text-[14px] lg:leading-[1.5] lg:text-inherit">
            <PolicyText text={item.text} />
          </p>
        </li>
      ))}
    </List>
  )
}

function PolicyList({ items }) {
  return (
    <ul className={`flex flex-col gap-[14px] ${body}`}>
      {items.map((item, index) => {
        const plain = typeof item === 'object' && !Array.isArray(item)
        return (
          <li key={index}>
            {!(plain && item.marker === false) && <span aria-hidden="true">•&nbsp;&nbsp;</span>}
            <PolicyText text={plain ? item.text : item} />
          </li>
        )
      })}
    </ul>
  )
}

function PolicyBlock({ block }) {
  if (block.type === 'cards') return <PolicyCards ordered={block.ordered} items={block.items} />
  if (block.type === 'list') return <PolicyList items={block.items} />
  return (
    <p className={body}>
      <PolicyText text={block.text} />
    </p>
  )
}

// One titled section of a policy page, linkable by its id.
function PolicySection({ section }) {
  const rule = section.highlight ? '' : 'lg:border-b lg:border-[#e7e5e1] lg:pb-[14px]'
  return (
    <section
      id={section.id}
      aria-labelledby={`${section.id}-title`}
      className={`flex scroll-mt-4 flex-col gap-[14px] border-t border-line pt-5 first:border-t-0 first:pt-0 lg:scroll-mt-6 lg:border-t-0 lg:pt-0 ${rule}`}
    >
      <h2 id={`${section.id}-title`} className="text-[20px] leading-[1.55] font-semibold text-[#111] lg:text-[24px] lg:leading-[normal] lg:text-[#1f1d1a]">
        {section.title}
      </h2>
      {section.blocks.map((block, index) => (
        <PolicyBlock key={index} block={block} />
      ))}
    </section>
  )
}

export default PolicySection

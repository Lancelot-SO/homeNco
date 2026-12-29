import { Link } from 'react-router'

const linkClass = 'underline underline-offset-2 transition-colors hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

// Policy copy: a string, or an array mixing strings with links ({ text, to } or { text, href }).
function PolicyText({ text, linkClassName = linkClass }) {
  if (typeof text === 'string') return text
  return text.map((part, index) => {
    if (typeof part === 'string') return part
    if (part.to) {
      return (
        <Link key={index} to={part.to} className={linkClassName}>
          {part.text}
        </Link>
      )
    }
    const external = part.href.startsWith('http')
    return (
      <a key={index} href={part.href} target={external ? '_blank' : undefined} rel={external ? 'noreferrer' : undefined} className={linkClassName}>
        {part.text}
      </a>
    )
  })
}

export default PolicyText

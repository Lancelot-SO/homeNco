import { Link } from 'react-router'
import { buttonSizes, buttonVariants } from './styles'

// Admin button. `size={null}` leaves padding and text size to `className`. Renders a router link when given `to`, a plain link when given `href`, otherwise a button.
function Button({ variant = 'primary', size = 'md', icon, to, href, className = '', children, ...props }) {
  const classes = `${buttonVariants[variant]} ${buttonSizes[size] ?? ''} ${className}`
  const content = (
    <>
      {icon && <img src={icon} alt="" className="shrink-0" />}
      {children}
    </>
  )
  if (to)
    return (
      <Link to={to} className={classes} {...props}>
        {content}
      </Link>
    )
  if (href)
    return (
      <a href={href} className={classes} {...props}>
        {content}
      </a>
    )
  return (
    <button type="button" className={classes} {...props}>
      {content}
    </button>
  )
}

export default Button

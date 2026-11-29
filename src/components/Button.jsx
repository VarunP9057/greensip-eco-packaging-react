import { Link } from 'react-router-dom'
import { ArrowIcon } from './Icons.jsx'

// Reusable button: renders a router <Link> when `to` is given, otherwise a <button>
export default function Button({ to, onClick, variant = 'dark', icon = true, type = 'button', children, ...rest }) {
  const cls = `btn btn-${variant}`
  const inner = (<>{children}{icon && <ArrowIcon size={18} />}</>)
  if (to) return <Link to={to} className={cls} {...rest}>{inner}</Link>
  return <button type={type} className={cls} onClick={onClick} {...rest}>{inner}</button>
}

import { Link } from 'react-router-dom'
import { ArrowIcon } from './Icons.jsx'

export default function ChoiceCard({ to, img, title, text, tone }) {
  return (
    <Link to={to} className={`choice-card ${tone}`}>
      <img src={img} alt="" />
      <div>
        <h3>{title}</h3>
        <p>{text}</p>
      </div>
      <span className="round-arrow" aria-hidden="true"><ArrowIcon size={20} /></span>
    </Link>
  )
}

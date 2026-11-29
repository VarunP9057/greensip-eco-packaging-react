import Button from './Button.jsx'
import { LeafLogo } from './Icons.jsx'

export default function CtaBanner({ script, text, buttonLabel, to }) {
  return (
    <section className="cta container">
      <LeafLogo size={72} color="#F3EBDD" />
      <div>
        <p className="script">{script}</p>
        <p>{text}</p>
      </div>
      {to && <Button to={to} variant="light">{buttonLabel}</Button>}
    </section>
  )
}

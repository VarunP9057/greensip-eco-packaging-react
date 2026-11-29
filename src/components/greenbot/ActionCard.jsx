import { useNavigate } from 'react-router-dom'
import { useOrders } from '../../context/OrdersContext.jsx'

export default function ActionCard({ action }) {
  const navigate = useNavigate()
  const { addToCart } = useOrders()

  if (!action) return null

  const handleClick = () => {
    if (action.type === 'navigate' && action.payload?.path) {
      navigate(action.payload.path)
    } else if (action.type === 'cart' && action.payload) {
      addToCart(action.payload)
    }
  }

  return (
    <button className="greenbot-action-btn" onClick={handleClick}>
      {action.label}
    </button>
  )
}

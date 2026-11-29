import { Link } from 'react-router-dom'
import { useOrders } from '../../context/OrdersContext.jsx'
import { CartIcon } from '../Icons.jsx'

export default function ProductCard({ product }) {
  const { addToCart } = useOrders()

  if (!product) return null

  const handleAdd = () => {
    addToCart({
      productId: product.id,
      item: product.name,
      name: product.name,
      material: product.material,
      size: product.size || '500 ml',
      qty: 1,
      unitPrice: product.price,
      total: product.price,
    })
  }

  return (
    <div className="greenbot-product-card">
      {product.img && (
        <img
          src={product.img}
          alt={product.name}
          className="greenbot-product-img"
          loading="lazy"
        />
      )}
      <div className="greenbot-product-info">
        <span style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.05em', opacity: 0.75, color: '#354B32' }}>
          {product.material} · {product.size}
        </span>
        <span className="greenbot-product-name">{product.name}</span>
        <span className="greenbot-product-price">{product.priceDisplay || `₹${product.price}`}</span>
        <button
          className="greenbot-add-cart-btn"
          onClick={handleAdd}
          title="Add to GreenSip Cart"
        >
          <CartIcon size={13} color="#F3EBDD" /> Add to Cart
        </button>
      </div>
    </div>
  )
}

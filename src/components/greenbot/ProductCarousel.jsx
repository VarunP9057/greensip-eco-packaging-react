import ProductCard from './ProductCard.jsx'

export default function ProductCarousel({ products = [] }) {
  if (!products || products.length === 0) return null

  return (
    <div className="greenbot-carousel-wrap" aria-label="Suggested Products">
      {products.map((p, idx) => (
        <ProductCard key={p.id || idx} product={p} />
      ))}
    </div>
  )
}

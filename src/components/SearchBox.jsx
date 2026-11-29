import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

export const POPULAR = ['Cold coffee', 'Fruit juice', 'Hot tea', 'Ice cream', 'Water for the gym', 'Straw', 'Spoon', 'Gift']

// Big search bar. Searching opens the Search page with the answer.
export default function SearchBox({ initial = '', showChips = true }) {
  const navigate = useNavigate()
  const [q, setQ] = useState(initial)
  useEffect(() => setQ(initial), [initial])
  const go = (text) => { const v = text.trim(); if (v) navigate(`/search?q=${encodeURIComponent(v)}`) }
  return (
    <div className="searchbox-wrap">
      <form className="searchbox" role="search" onSubmit={(e) => { e.preventDefault(); go(q) }}>
        <label htmlFor="site-search" className="sr">Search products</label>
        <input id="site-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder='Try "cold coffee", "500 ml bottle", "spoon" or "gift"' />
        <button type="submit" className="btn btn-dark">Search</button>
      </form>
      {showChips && (
        <div className="row chips">
          {POPULAR.map((p) => <button type="button" key={p} className="chip" onClick={() => go(p)}>{p}</button>)}
        </div>
      )}
    </div>
  )
}

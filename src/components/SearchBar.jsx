// Bonus: search box used on the Orders page
export default function SearchBar({ value, onChange, placeholder = 'Search…' }) {
  return (
    <div className="searchbar">
      <label htmlFor="search" className="sr">Search</label>
      <input id="search" type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
    </div>
  )
}

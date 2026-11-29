// Reusable radio buttons. variant: 'pill' | 'swatch' | 'card'
export default function RadioGroup({ legend, name, value, onChange, options, variant = 'pill', hideLegend = false }) {
  return (
    <fieldset className="field radio-set">
      <legend className={hideLegend ? 'sr' : ''}>{legend}</legend>
      <div className={`radio-row ${variant}`}>
        {options.map((o) => (
          <label key={o.value} className={`radio ${value === o.value ? 'on' : ''}`} title={o.label}>
            <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} />
            {o.swatch && <span className="swatch" style={{ background: o.swatch }} />}
            {o.icon && <span className="ricon">{o.icon}</span>}
            <span className={variant.includes('swatch') ? 'sr' : ''}>{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

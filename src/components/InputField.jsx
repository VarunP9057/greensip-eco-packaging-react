// Reusable text / email / number input with label and error message
export default function InputField({ label, id, error, ...rest }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} aria-invalid={!!error} {...rest} />
      {error && <span className="error">{error}</span>}
    </div>
  )
}

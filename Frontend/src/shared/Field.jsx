export default function Field({ label, error, children, ...input }) {
  return (
    <label>
      {label}
      {children ?? <input {...input} />}
      {error && <small className="field-error">{error}</small>}
    </label>
  )
}

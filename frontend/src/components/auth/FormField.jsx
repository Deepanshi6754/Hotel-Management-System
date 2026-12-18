export default function FormField({ label, htmlFor, error, helperText, required, children }) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={htmlFor} className="block text-xs font-semibold tracking-wide text-[#0F1E36]">
          {label}
          {required && <span className="ml-0.5 text-[#C89B3C]">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p className="text-xs font-medium text-red-600" role="alert">
          {error}
        </p>
      ) : (
        helperText && <p className="text-xs text-[#777777]">{helperText}</p>
      )}
    </div>
  );
}

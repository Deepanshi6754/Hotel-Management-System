import { useId } from 'react';

export default function Select({
  label,
  error,
  options = [],
  placeholder = 'Select an option',
  id,
  className = '',
  children,
  ...props
}) {
  const generatedId = useId();
  const selectId = id || generatedId;
  const accessibleLabel = props['aria-label'] || label || placeholder || props.name || 'Select option';

  return (
    <div className={`min-w-0 space-y-1.5 ${className}`}>
      {label && (
        <label htmlFor={selectId} className="block text-xs font-semibold tracking-wide text-[#0F1E36]">
          {label}
          {props.required && <span className="ml-0.5 text-[#C89B3C]">*</span>}
        </label>
      )}
      <select
        id={selectId}
        aria-label={!label ? accessibleLabel : undefined}
        className={`w-full min-w-0 rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#0F1E36] transition-colors outline-none focus:ring-2 ${
          error
            ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-red-100'
            : 'border-[#DFD8CA] hover:border-[#C7BEA9] focus:border-[#0F1E36] focus:ring-[#C89B3C]/20'
        }`}
        {...props}
      >
        {children || (
          <>
            {placeholder && <option value="">{placeholder}</option>}
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </>
        )}
      </select>
      {error && <p className="text-xs font-medium text-[#DC2626]">{error}</p>}
    </div>
  );
}

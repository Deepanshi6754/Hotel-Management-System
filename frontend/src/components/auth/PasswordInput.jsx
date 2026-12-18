import { forwardRef, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import FormField from './FormField';

const PasswordInput = forwardRef(function PasswordInput(
  { label, error, helperText, required, id, className = '', ...props },
  ref
) {
  const [visible, setVisible] = useState(false);
  const inputId = id || props.name;

  return (
    <FormField label={label} htmlFor={inputId} error={error} helperText={helperText} required={required}>
      <div className="relative">
        <input
          ref={ref}
          id={inputId}
          type={visible ? 'text' : 'password'}
          className={`w-full rounded-lg border bg-white py-2.5 pr-10 pl-3.5 text-sm text-[#0F1E36] placeholder:text-[#64748B]/70 outline-none transition focus:border-[#0F1E36] focus:ring-2 focus:ring-[#C89B3C]/25 ${
            error ? 'border-red-500 focus:border-red-500 focus:ring-red-100' : 'border-[#E5E2DA]'
          } ${className}`}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-[#64748B] hover:bg-[#F8F6F1] hover:text-[#0F1E36]"
          aria-label={visible ? 'Hide password' : 'Show password'}
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
    </FormField>
  );
});

export default PasswordInput;

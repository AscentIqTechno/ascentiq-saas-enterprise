import { forwardRef } from 'react';

const Input = forwardRef(function Input(
  { label, error, hint, type = 'text', className = '', ...rest },
  ref
) {
  return (
    <div className={className}>
      {label && <label className="block text-sm font-medium text-theme-text mb-1.5">{label}</label>}
      <input
        ref={ref}
        type={type}
        className={`w-full px-4 py-2.5 rounded-xl border bg-background text-theme-text placeholder-gray-400 transition outline-none ${
          error
            ? 'border-red-300 focus:border-red-500 focus:ring-4 focus:ring-red-100'
            : 'border-theme-border focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100'
        }`}
        {...rest}
      />
      {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
      {hint && !error && <p className="mt-1.5 text-xs text-theme-muted">{hint}</p>}
    </div>
  );
});

export default Input;

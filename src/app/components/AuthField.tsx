import React, { forwardRef, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { Icons } from './Icons';

type IconComponent = React.ComponentType<{ size?: number; className?: string; 'aria-hidden'?: boolean }>;

interface AuthFieldProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'id' | 'type'> {
  id: string;
  label: string;
  icon: IconComponent;
  type?: 'text' | 'email' | 'password';
  /** Inline error shown under the field. Marks the input invalid. */
  error?: string;
  /** Optional helper text shown under the field when there is no error. */
  hint?: string;
  /** Extra element placed on the right of the label row (e.g. "Forgot password?"). */
  labelAside?: React.ReactNode;
}

/**
 * Labelled input used on the auth screens. Wires up the visible label,
 * inline error (aria-invalid + aria-describedby) and, for passwords,
 * an accessible show/hide toggle.
 */
export const AuthField = forwardRef<HTMLInputElement, AuthFieldProps>(function AuthField(
  { id, label, icon: Icon, type = 'text', error, hint, labelAside, className, ...inputProps },
  ref
) {
  const [revealed, setRevealed] = useState(false);
  const isPassword = type === 'password';
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy = error ? errorId : hint ? hintId : undefined;

  return (
    <div className={className}>
      <div className="flex items-end justify-between gap-3 mb-1.5">
        <label htmlFor={id} className="block text-sm font-bold text-slate-700">
          {label}
        </label>
        {labelAside}
      </div>
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
          <Icon size={18} aria-hidden className={error ? 'text-red-500' : 'text-slate-500'} />
        </div>
        <input
          ref={ref}
          id={id}
          type={isPassword && revealed ? 'text' : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={`block w-full h-12 pl-10 ${isPassword ? 'pr-12' : 'pr-3'} rounded-xl border bg-white text-base text-slate-900 font-medium placeholder:text-slate-500 placeholder:font-normal focus:outline-none focus:ring-2 transition-all ${
            error
              ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
              : 'border-slate-200 focus:border-[#0061FF] focus:ring-blue-100'
          }`}
          {...inputProps}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setRevealed((v) => !v)}
            aria-label={revealed ? 'Hide password' : 'Show password'}
            aria-pressed={revealed}
            aria-controls={id}
            className="absolute inset-y-0 right-0 w-12 flex items-center justify-center rounded-r-xl text-slate-500 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0061FF]"
          >
            {revealed ? <Icons.EyeOff size={18} aria-hidden /> : <Icons.Eye size={18} aria-hidden />}
          </button>
        )}
      </div>
      {error ? (
        <p id={errorId} role="alert" className="mt-1.5 flex items-start gap-1.5 text-sm font-medium text-red-600">
          <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden />
          <span>{error}</span>
        </p>
      ) : hint ? (
        <p id={hintId} className="mt-1.5 text-sm text-slate-500">
          {hint}
        </p>
      ) : null}
    </div>
  );
});

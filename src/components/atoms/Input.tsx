import { forwardRef } from 'react';
import clsx from 'clsx';

interface Props extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  variant?: 'default' | 'filled';
  required?: boolean;
}

export const Input = forwardRef<HTMLInputElement, Props>(function Input({
  label,
  error,
  helperText,
  leftIcon,
  rightIcon,
  variant = 'default',
  className,
  id,
  required = false,
  'aria-describedby': ariaDescribedBy,
  'aria-label': ariaLabel,
  ...props
}, ref) {
  const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`;
  const errorId = `${inputId}-error`;
  const helperTextId = `${inputId}-helper`;
  const hasError = Boolean(error);

  // Build aria-describedby string
  const describedByIds = [
    ariaDescribedBy,
    error ? errorId : null,
    helperText ? helperTextId : null
  ].filter(Boolean).join(' ');

  const inputClasses = clsx(
    'input',
    {
      'input-error': hasError,
      'pl-10': leftIcon,
      'pr-10': rightIcon,
      'bg-neutral-50 border-neutral-200': variant === 'filled'
    },
    className
  );

  return (
    <div className="w-full">
      {label && (
        <label 
          htmlFor={inputId}
          className={clsx(
            "block text-sm font-medium text-neutral-700 mb-2",
            { "after:content-['*'] after:text-danger-500 after:ml-1": required }
          )}
        >
          {label}
        </label>
      )}
      
      <div className="relative">
        {leftIcon && (
          <div 
            className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"
            aria-hidden={true}
          >
            <span className="text-neutral-400 text-sm">
              {leftIcon}
            </span>
          </div>
        )}
        
        <input
          ref={ref}
          id={inputId}
          className={inputClasses}
          aria-invalid={hasError}
          aria-describedby={describedByIds || undefined}
          aria-label={ariaLabel}
          aria-required={required}
          required={required}
          {...props}
        />
        
        {rightIcon && (
          <div 
            className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none"
            aria-hidden={true}
          >
            <span className="text-neutral-400 text-sm">
              {rightIcon}
            </span>
          </div>
        )}
      </div>
      
      {error && (
        <p 
          id={errorId}
          className="mt-2 text-sm text-danger-600"
          role="alert"
          aria-live="polite"
        >
          {error}
        </p>
      )}
      
      {helperText && !error && (
        <p 
          id={helperTextId}
          className="mt-2 text-sm text-neutral-500"
        >
          {helperText}
        </p>
      )}
    </div>
  );
});

Input.displayName = 'Input';
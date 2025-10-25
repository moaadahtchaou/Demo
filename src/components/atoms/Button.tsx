import { forwardRef } from 'react';
import clsx from 'clsx';

interface Props extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, Props>(function Button({ 
  variant = 'primary', 
  size = 'md',
  loading = false,
  leftIcon,
  rightIcon,
  className, 
  children,
  disabled,
  'aria-label': ariaLabel,
  'aria-describedby': ariaDescribedBy,
  ...props 
}, ref) {
  const baseClasses = 'btn';
  
  const variantClasses = {
    primary: 'btn-primary',
    secondary: 'btn-secondary', 
    outline: 'btn-outline',
    ghost: 'btn-ghost',
    danger: 'bg-danger-500 text-white hover:bg-danger-600 focus:ring-danger-500 shadow-sm hover:shadow-md'
  };
  
  const sizeClasses = {
    sm: 'btn-sm',
    md: '',
    lg: 'btn-lg'
  };

  const isDisabled = disabled || loading;

  // Generate accessible label for loading state
  const accessibleLabel = loading 
    ? `${ariaLabel || children || 'Button'} - Loading`
    : ariaLabel;

  return (
    <button 
      ref={ref} 
      className={clsx(
        baseClasses,
        variantClasses[variant],
        sizeClasses[size],
        {
          'opacity-50 cursor-not-allowed': isDisabled,
          'animate-pulse': loading
        },
        className
      )}
      disabled={isDisabled}
      aria-label={accessibleLabel}
      aria-describedby={ariaDescribedBy}
      aria-disabled={isDisabled}
      role="button"
      tabIndex={isDisabled ? -1 : 0}
      {...props}
    >
      {loading && (
        <svg 
          className="animate-spin -ml-1 mr-2 h-4 w-4" 
          xmlns="http://www.w3.org/2000/svg" 
          fill="none" 
          viewBox="0 0 24 24"
          aria-hidden={true}
        >
          <circle 
            className="opacity-25" 
            cx="12" 
            cy="12" 
            r="10" 
            stroke="currentColor" 
            strokeWidth="4"
          />
          <path 
            className="opacity-75" 
            fill="currentColor" 
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      )}
      
      {leftIcon && !loading && (
        <span className="mr-2" aria-hidden={true}>
          {leftIcon}
        </span>
      )}
      
      <span className={clsx({ 'sr-only': loading && !children })}>
        {children}
      </span>
      
      {rightIcon && !loading && (
        <span className="ml-2" aria-hidden={true}>
          {rightIcon}
        </span>
      )}
    </button>
  );
});

Button.displayName = 'Button';
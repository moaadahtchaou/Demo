import { forwardRef } from 'react';
import clsx from 'clsx';

interface Props extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'neutral';
  size?: 'sm' | 'md' | 'lg';
  dot?: boolean;
  as?: 'span' | 'div';
}

export const Badge = forwardRef<HTMLElement, Props>(function Badge({
  variant = 'neutral',
  size = 'md',
  dot = false,
  as: Component = 'span',
  className,
  children,
  role = 'status',
  'aria-label': ariaLabel,
  ...props
}, ref) {
  const baseClasses = 'badge';
  
  const variantClasses = {
    primary: 'badge-primary',
    secondary: 'badge-secondary',
    success: 'badge-success',
    warning: 'badge-warning',
    danger: 'badge-danger',
    neutral: 'badge-neutral'
  };
  
  const sizeClasses = {
    sm: 'badge-sm',
    md: 'badge-md',
    lg: 'badge-lg'
  };

  // Generate accessible label for dot badges or when no children
  const accessibleLabel = ariaLabel || 
    (dot ? `${variant} status indicator` : 
     (!children ? `${variant} badge` : undefined));

  return (
    <Component
      ref={ref as any}
      className={clsx(
        baseClasses,
        variantClasses[variant],
        sizeClasses[size],
        {
          'badge-dot': dot
        },
        className
      )}
      role={role}
      aria-label={accessibleLabel}
      {...props}
    >
      {dot ? (
        <span 
          className="badge-dot-indicator" 
          aria-hidden={true}
        />
      ) : (
        children
      )}
    </Component>
  );
});

Badge.displayName = 'Badge';
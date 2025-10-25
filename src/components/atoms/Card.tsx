import { forwardRef } from 'react';
import clsx from 'clsx';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'elevated' | 'outlined';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  as?: 'div' | 'article' | 'section';
}

interface CardSectionProps extends React.HTMLAttributes<HTMLDivElement> {
  as?: 'div' | 'header' | 'main' | 'footer';
}

export const Card = forwardRef<HTMLDivElement, CardProps>(function Card({
  variant = 'default',
  padding = 'md',
  as: Component = 'div',
  className,
  children,
  role,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  'aria-describedby': ariaDescribedBy,
  ...props
}, ref) {
  const cardClasses = clsx(
    'card',
    {
      'shadow-medium': variant === 'elevated',
      'border-2': variant === 'outlined',
      'p-0': padding === 'none',
      'p-4': padding === 'sm',
      'p-6': padding === 'md',
      'p-8': padding === 'lg'
    },
    className
  );

  return (
    <Component 
      ref={ref} 
      className={cardClasses} 
      role={role}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      aria-describedby={ariaDescribedBy}
      tabIndex={role === 'button' || role === 'link' ? 0 : undefined}
      {...props}
    >
      {children}
    </Component>
  );
});

export const CardHeader = forwardRef<HTMLDivElement, CardSectionProps>(function CardHeader({
  as: Component = 'div',
  className,
  children,
  role,
  'aria-level': ariaLevel,
  ...props
}, ref) {
  return (
    <Component 
      ref={ref} 
      className={clsx('card-header', className)} 
      role={role || (Component === 'header' ? 'banner' : undefined)}
      aria-level={ariaLevel}
      {...props}
    >
      {children}
    </Component>
  );
});

export const CardBody = forwardRef<HTMLDivElement, CardSectionProps>(function CardBody({
  as: Component = 'div',
  className,
  children,
  role,
  ...props
}, ref) {
  return (
    <Component 
      ref={ref} 
      className={clsx('card-body', className)} 
      role={role || (Component === 'main' ? 'main' : undefined)}
      {...props}
    >
      {children}
    </Component>
  );
});

export const CardFooter = forwardRef<HTMLDivElement, CardSectionProps>(function CardFooter({
  as: Component = 'div',
  className,
  children,
  role,
  ...props
}, ref) {
  return (
    <Component 
      ref={ref} 
      className={clsx('card-footer', className)} 
      role={role || (Component === 'footer' ? 'contentinfo' : undefined)}
      {...props}
    >
      {children}
    </Component>
  );
});

Card.displayName = 'Card';
CardHeader.displayName = 'CardHeader';
CardBody.displayName = 'CardBody';
CardFooter.displayName = 'CardFooter';
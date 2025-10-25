import React from 'react';
import { clsx } from 'clsx';

export interface IconProps {
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  className?: string;
  'aria-label'?: string;
  'aria-hidden'?: boolean;
}

const sizeClasses = {
  xs: 'w-3 h-3',
  sm: 'w-4 h-4',
  md: 'w-5 h-5',
  lg: 'w-6 h-6',
  xl: 'w-8 h-8',
  '2xl': 'w-10 h-10',
};

export const Icon: React.FC<IconProps> = ({
  name,
  size = 'md',
  className,
  'aria-label': ariaLabel,
  'aria-hidden': ariaHidden = !ariaLabel,
  ...props
}) => {
  return (
    <svg
      className={clsx(
        'inline-block fill-current',
        sizeClasses[size],
        className
      )}
      aria-label={ariaLabel}
      aria-hidden={ariaHidden}
      role={ariaLabel ? 'img' : 'presentation'}
      {...props}
    >
      <use href={`#icon-${name}`} />
    </svg>
  );
};

// Common icon names for type safety
export type IconName = 
  | 'menu'
  | 'close'
  | 'search'
  | 'settings'
  | 'user'
  | 'calendar'
  | 'document'
  | 'download'
  | 'upload'
  | 'edit'
  | 'delete'
  | 'check'
  | 'x'
  | 'chevron-down'
  | 'chevron-up'
  | 'chevron-left'
  | 'chevron-right'
  | 'arrow-left'
  | 'arrow-right'
  | 'plus'
  | 'minus'
  | 'home'
  | 'dashboard'
  | 'meetings'
  | 'invitations'
  | 'agenda'
  | 'documents'
  | 'minutes'
  | 'decisions'
  | 'archive'
  | 'language'
  | 'loading'
  | 'success'
  | 'error'
  | 'warning'
  | 'info';

export default Icon;
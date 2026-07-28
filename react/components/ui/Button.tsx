import * as React from 'react';
import { Button as HeroButton } from '@heroui/react';
import type { ButtonProps as HeroButtonProps } from '@heroui/react';
import { cn } from '../../lib/utils';

export interface ButtonProps extends Omit<HeroButtonProps, 'variant' | 'size'> {
  asChild?: boolean;
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link' | HeroButtonProps['variant'];
  size?: 'default' | 'sm' | 'lg' | 'icon' | 'icon-sm' | HeroButtonProps['size'];
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, color, ...props }, ref) => {
    // Map internal variants to HeroUI variants if they differ
    // internal: default, destructive, outline, secondary, ghost, link
    // HeroUI: solid, bordered, light, flat, faded, shadow
    
    let resolvedVariant: HeroButtonProps['variant'] = 'solid';
    let resolvedColor: HeroButtonProps['color'] = color || 'default';

    switch (variant) {
      case 'outline':
        resolvedVariant = 'bordered';
        break;
      case 'ghost':
        resolvedVariant = 'light';
        break;
      case 'secondary':
        resolvedVariant = 'flat';
        resolvedColor = 'secondary';
        break;
      case 'destructive':
        resolvedColor = 'danger';
        break;
      case 'link':
        resolvedVariant = 'light';
        resolvedColor = 'primary';
        break;
      case 'default':
      default:
        resolvedVariant = 'solid';
        break;
    }

    // Map internal sizes to HeroUI sizes
    // internal: default, sm, lg, icon, icon-sm
    // HeroUI: sm, md, lg
    let resolvedSize: HeroButtonProps['size'] = 'md';
    if (size === 'sm' || size === 'icon-sm') resolvedSize = 'sm';
    if (size === 'lg') resolvedSize = 'lg';

    return (
      <HeroButton
        ref={ref}
        variant={resolvedVariant}
        color={resolvedColor}
        size={resolvedSize}
        className={cn(
          (size === 'icon' || size === 'icon-sm') && 'min-w-0 p-1',
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';

export { Button };


import * as React from 'react';
import { Tooltip as HeroTooltip } from '@heroui/react';

interface TooltipProps {
  content: React.ReactNode;
  children: React.ReactElement;
  side?: 'top' | 'bottom' | 'left' | 'right';
  delayMs?: number;
}

export function Tooltip({ content, children, side = 'bottom', delayMs = 400 }: TooltipProps) {
  return (
    <HeroTooltip
      content={content}
      placement={side}
      delay={delayMs}
      closeDelay={0}
      showArrow
      classNames={{
        content: 'text-xs px-2 py-1 bg-slate-900 text-white rounded-md',
      }}
    >
      {children}
    </HeroTooltip>
  );
}


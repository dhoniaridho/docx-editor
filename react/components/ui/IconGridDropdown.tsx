/**
 * Shared icon-grid dropdown used by image toolbar controls.
 *
 * Renders a trigger button (icon + chevron) that opens a floating
 * row of icon buttons. Handles click-outside, Escape, focus-stealing
 * prevention, and optional active-state highlighting.
 */

import { useState, useCallback } from 'react';
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
  Button,
} from '@heroui/react';
import { MaterialSymbol } from './MaterialSymbol';
import { cn } from '../../lib/utils';

const ICON_SIZE = 20;

export interface IconGridOption<T extends string = string> {
  value: T;
  label: string;
  iconName: string;
}

export interface IconGridDropdownProps<T extends string = string> {
  /** Options to display in the grid */
  options: IconGridOption<T>[];
  /** Currently active value (highlighted in the grid), or null */
  activeValue?: T | null;
  /** Icon shown on the trigger button */
  triggerIcon: string;
  /** Tooltip text when closed */
  tooltipContent: string;
  /** Fired when an option is clicked */
  onSelect: (value: T) => void;
  disabled?: boolean;
  /** aria-label for the trigger button */
  ariaLabel?: string;
  /** data-testid for the trigger button */
  testId?: string;
}

export function IconGridDropdown<T extends string = string>({
  options,
  activeValue,
  triggerIcon,
  tooltipContent,
  onSelect,
  disabled = false,
  ariaLabel,
  testId,
}: IconGridDropdownProps<T>) {
  const [isOpen, setIsOpen] = useState(false);

  const handleOptionClick = useCallback(
    (value: T) => {
      if (!disabled) onSelect(value);
      setIsOpen(false);
    },
    [disabled, onSelect]
  );

  const trigger = (
    <Button
      variant="light"
      size="sm"
      radius="sm"
      isDisabled={disabled}
      className={cn(
        'h-8 px-1.5 min-w-0 text-default-500 hover:bg-default-100 flex items-center gap-0',
        isOpen && 'bg-default-100'
      )}
      title={tooltipContent}
      aria-label={ariaLabel ?? tooltipContent}
      data-testid={testId}
    >
      <MaterialSymbol name={triggerIcon} size={ICON_SIZE} />
      <MaterialSymbol name="arrow_drop_down" size={14} className="opacity-50" />
    </Button>
  );

  return (
    <Popover 
      isOpen={isOpen} 
      onOpenChange={setIsOpen} 
      placement="bottom-start" 
      radius="md" 
      showArrow={false}
      offset={4}
      className="ep-root"
    >
      <PopoverTrigger>
        {trigger}
      </PopoverTrigger>
      <PopoverContent className="p-1.5 bg-content1 border border-divider shadow-lg">
        <div 
          className="flex gap-0.5"
          onMouseDown={(e) => e.preventDefault()}
        >
          {options.map((option) => {
            const isActive = activeValue === option.value;
            return (
              <button
                key={option.value}
                type="button"
                title={option.label}
                data-testid={testId ? `${testId}-${option.value}` : undefined}
                className={cn(
                  "flex items-center justify-center w-8 h-8 rounded transition-colors",
                  isActive ? "bg-primary/10 text-primary" : "text-default-600 hover:bg-default-100"
                )}
                onClick={() => handleOptionClick(option.value)}
              >
                <MaterialSymbol name={option.iconName} size={18} />
              </button>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}

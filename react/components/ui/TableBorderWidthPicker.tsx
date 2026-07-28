/**
 * TableBorderWidthPicker - Popover with border width options
 *
 * Shows 5 width options as horizontal lines at that thickness.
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
import type { TableAction } from './TableToolbar';
import { useTranslation } from '../../i18n';

export interface TableBorderWidthPickerProps {
  onAction: (action: TableAction) => void;
  disabled?: boolean;
}

const WIDTH_OPTIONS: { size: number; label: string; thickness: number }[] = [
  { size: 4, label: '0.5 pt', thickness: 0.5 },
  { size: 8, label: '1 pt', thickness: 1 },
  { size: 12, label: '1.5 pt', thickness: 1.5 },
  { size: 16, label: '2 pt', thickness: 2 },
  { size: 24, label: '3 pt', thickness: 3 },
];

export function TableBorderWidthPicker({
  onAction,
  disabled = false,
}: TableBorderWidthPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { t } = useTranslation();

  const handleSelect = useCallback(
    (size: number) => {
      onAction({ type: 'borderWidth', size });
      setIsOpen(false);
    },
    [onAction]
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
      title={t('table.borderWidth')}
      aria-label={t('table.borderWidth')}
    >
      <MaterialSymbol name="line_weight" size={20} />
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
      <PopoverContent className="p-1 bg-content1 border border-divider shadow-lg">
        <div 
          className="flex flex-col min-w-[120px]"
          onMouseDown={(e) => e.preventDefault()}
        >
          {WIDTH_OPTIONS.map(({ size, label, thickness }) => (
            <button
              key={size}
              type="button"
              className="flex items-center gap-3 px-3 py-2 w-full hover:bg-default-100 transition-colors text-default-600 text-xs"
              onClick={() => handleSelect(size)}
            >
              <div
                className="w-[50px] bg-black"
                style={{
                  height: Math.max(thickness, 1),
                  borderRadius: thickness > 2 ? 1 : 0,
                }}
              />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}

export default TableBorderWidthPicker;

/**
 * TableBorderPicker - Google Docs-style border preset popover
 *
 * Shows a grid of border preset buttons: All, Outside, Inside,
 * Top, Bottom, Left, Right, and Clear.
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
import type { TranslationKey } from '../../i18n';

export interface TableBorderPickerProps {
  onAction: (action: TableAction) => void;
  disabled?: boolean;
}

const BORDER_PRESETS: { action: TableAction; icon: string; labelKey: TranslationKey }[] = [
  { action: 'borderAll', icon: 'border_all', labelKey: 'table.borders.all' },
  { action: 'borderOutside', icon: 'border_outer', labelKey: 'table.borders.outside' },
  { action: 'borderInside', icon: 'border_inner', labelKey: 'table.borders.inside' },
  { action: 'borderTop', icon: 'border_top', labelKey: 'table.borders.top' },
  { action: 'borderBottom', icon: 'border_bottom', labelKey: 'table.borders.bottom' },
  { action: 'borderLeft', icon: 'border_left', labelKey: 'table.borders.left' },
  { action: 'borderRight', icon: 'border_right', labelKey: 'table.borders.right' },
  { action: 'borderNone', icon: 'border_clear', labelKey: 'table.borders.none' },
];

export function TableBorderPicker({ onAction, disabled = false }: TableBorderPickerProps) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

  const handlePreset = useCallback(
    (action: TableAction) => {
      onAction(action);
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
      title={t('table.borders.tooltip')}
      aria-label={t('table.borders.styleAriaLabel')}
    >
      <MaterialSymbol name="border_all" size={20} />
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
      <PopoverContent className="p-2 bg-content1 border border-divider shadow-lg">
        <div
          className="grid grid-cols-4 gap-0.5"
          onMouseDown={(e) => e.preventDefault()}
        >
          {BORDER_PRESETS.map(({ action, icon, labelKey }) => (
            <button
              key={typeof action === 'string' ? action : action.type}
              type="button"
              title={t(labelKey)}
              className="flex items-center justify-center w-8 h-8 rounded hover:bg-default-100 transition-colors text-default-600"
              onClick={() => handlePreset(action)}
            >
              <MaterialSymbol name={icon} size={18} />
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}

export default TableBorderPicker;

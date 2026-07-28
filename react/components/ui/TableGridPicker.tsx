/**
 * TableGridPicker Component
 *
 * A compact grid picker dropdown for inserting tables.
 * Wraps TableGridInline with a toolbar button and dropdown.
 */

import React, { useState, useCallback } from 'react';
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
  Button,
} from '@heroui/react';
import { MaterialSymbol } from './MaterialSymbol';
import { TableGridInline } from './TableGridInline';
import { cn } from '../../lib/utils';
import { useTranslation } from '../../i18n';

// ============================================================================
// TYPES
// ============================================================================

export interface TableGridPickerProps {
  /** Callback when table dimensions are selected */
  onInsert: (rows: number, columns: number) => void;
  /** Whether the picker is disabled */
  disabled?: boolean;
  /** Grid dimensions (default 5x5) */
  gridRows?: number;
  gridColumns?: number;
  /** Additional CSS class */
  className?: string;
  /** Tooltip text */
  tooltip?: string;
}

// ============================================================================
// CONSTANTS
// ============================================================================

const DEFAULT_GRID_ROWS = 5;
const DEFAULT_GRID_COLUMNS = 5;

// ============================================================================
// STYLES
// ============================================================================

const dropdownPanelStyle: React.CSSProperties = {
  backgroundColor: 'white',
  border: '1px solid var(--doc-border)',
  borderRadius: 6,
  boxShadow: '0 4px 16px rgba(0, 0, 0, 0.12)',
  padding: 8,
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export function TableGridPicker({
  onInsert,
  disabled = false,
  gridRows = DEFAULT_GRID_ROWS,
  gridColumns = DEFAULT_GRID_COLUMNS,
  className,
  tooltip = 'Insert table',
}: TableGridPickerProps): React.ReactElement {
  const [isOpen, setIsOpen] = useState(false);
  const { t } = useTranslation();

  const handleInsert = useCallback(
    (rows: number, columns: number) => {
      onInsert(rows, columns);
      setIsOpen(false);
    },
    [onInsert]
  );

  const trigger = (
    <Button
      variant="light"
      size="sm"
      radius="sm"
      isIconOnly
      isDisabled={disabled}
      className={cn(
        'h-8 w-8 min-w-0 text-default-500 hover:bg-default-100',
        isOpen && 'bg-default-100',
        className
      )}
      title={tooltip}
      aria-label={tooltip}
    >
      <MaterialSymbol name="grid_on" size={20} />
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
        <div onMouseDown={(e) => e.preventDefault()}>
          <TableGridInline onInsert={handleInsert} gridRows={gridRows} gridColumns={gridColumns} />
        </div>
      </PopoverContent>
    </Popover>
  );
}

export default TableGridPicker;

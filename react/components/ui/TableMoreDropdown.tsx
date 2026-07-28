/**
 * TableMoreDropdown - Compact dropdown for less-used table actions
 *
 * Contains: delete row/column/table, vertical alignment, header row,
 * distribute columns, auto-fit, table alignment, cell margins,
 * text direction, no-wrap, row height, table properties.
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

export interface TableMoreDropdownProps {
  onAction: (action: TableAction) => void;
  disabled?: boolean;
  tableContext?: {
    isInTable: boolean;
    rowCount?: number;
    columnCount?: number;
    canSplitCell?: boolean;
    hasMultiCellSelection?: boolean;
    table?: { attrs?: { justification?: string } };
  } | null;
}

export function TableMoreDropdown({
  onAction,
  disabled = false,
  tableContext,
}: TableMoreDropdownProps) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  
  const currentJustification =
    (tableContext?.table?.attrs?.justification as 'left' | 'center' | 'right' | null | undefined) ??
    'left';

  const handleAction = useCallback(
    (action: TableAction) => {
      onAction(action);
      setIsOpen(false);
    },
    [onAction]
  );

  const menuItem = (
    id: string,
    icon: string,
    label: string,
    action: TableAction,
    opts?: { danger?: boolean; itemDisabled?: boolean }
  ) => {
    const isItemDisabled = disabled || opts?.itemDisabled;
    return (
      <button
        key={id}
        type="button"
        className={cn(
          "flex items-center gap-3 px-3 py-2 w-full text-sm text-left transition-colors rounded",
          isItemDisabled ? "opacity-40 cursor-not-allowed" : "hover:bg-default-100",
          opts?.danger && !isItemDisabled ? "text-danger" : "text-default-700"
        )}
        onClick={() => !isItemDisabled && handleAction(action)}
        disabled={isItemDisabled}
      >
        <MaterialSymbol
          name={icon}
          size={18}
          className={cn(opts?.danger && !isItemDisabled ? 'text-danger' : 'opacity-70')}
        />
        <span className="flex-1">{label}</span>
      </button>
    );
  };

  const trigger = (
    <Button
      variant="light"
      size="sm"
      radius="sm"
      isIconOnly
      isDisabled={disabled}
      className={cn(
        'h-8 w-8 min-w-0 text-default-500 hover:bg-default-100',
        isOpen && 'bg-default-100'
      )}
      title={t('table.moreOptions')}
      aria-label={t('table.moreOptions')}
    >
      <MaterialSymbol name="more_vert" size={20} />
    </Button>
  );

  return (
    <Popover 
      isOpen={isOpen} 
      onOpenChange={setIsOpen} 
      placement="bottom-end" 
      radius="md" 
      showArrow={false}
      offset={4}
      className="ep-root"
    >
      <PopoverTrigger>
        {trigger}
      </PopoverTrigger>
      <PopoverContent className="p-1.5 bg-content1 border border-divider shadow-lg w-[220px] max-h-[70vh] overflow-y-auto scrollbar-hide">
        <div 
          className="flex flex-col w-full"
          onMouseDown={(e) => e.preventDefault()}
        >
          {/* Insert actions */}
          {menuItem('addRowAbove', 'add', t('table.insertRowAbove'), 'addRowAbove')}
          {menuItem('addRowBelow', 'add', t('table.insertRowBelow'), 'addRowBelow')}
          {menuItem('addColumnLeft', 'add', t('table.insertColumnLeft'), 'addColumnLeft')}
          {menuItem('addColumnRight', 'add', t('table.insertColumnRight'), 'addColumnRight')}

          <div className="h-px bg-divider my-1.5 mx-1" />

          {/* Merge/Split */}
          {menuItem('mergeCells', 'call_merge', t('table.mergeCells'), 'mergeCells', {
            itemDisabled: !tableContext?.hasMultiCellSelection,
          })}
          {menuItem('splitCell', 'call_split', t('table.splitCell'), 'splitCell', {
            itemDisabled: !tableContext?.canSplitCell,
          })}

          <div className="h-px bg-divider my-1.5 mx-1" />

          {/* Delete actions */}
          {menuItem('deleteRow', 'delete', t('table.deleteRow'), 'deleteRow', {
            danger: true,
            itemDisabled: (tableContext?.rowCount ?? 0) <= 1,
          })}
          {menuItem('deleteColumn', 'delete', t('table.deleteColumn'), 'deleteColumn', {
            danger: true,
            itemDisabled: (tableContext?.columnCount ?? 0) <= 1,
          })}
          {menuItem('deleteTable', 'delete', t('table.deleteTable'), 'deleteTable', {
            danger: true,
          })}

          <div className="h-px bg-divider my-1.5 mx-1" />

          {/* Vertical alignment */}
          <div className="px-3 py-1 text-[11px] font-medium text-default-400 uppercase tracking-wider">
            {t('tableAdvanced.verticalAlignment')}
          </div>
          <div className="flex gap-1 px-2 py-1.5">
            {(['top', 'center', 'bottom'] as const).map((align) => {
              const icons = {
                top: 'vertical_align_top',
                center: 'vertical_align_center',
                bottom: 'vertical_align_bottom',
              };
              const labelKeys = {
                top: 'tableAdvanced.top' as const,
                center: 'tableAdvanced.middle' as const,
                bottom: 'tableAdvanced.bottom' as const,
              };
              return (
                <button
                  key={align}
                  type="button"
                  title={t(labelKeys[align])}
                  className="flex items-center justify-center w-8 h-8 rounded border border-divider hover:bg-default-100 transition-colors"
                  onClick={() => handleAction({ type: 'cellVerticalAlign', align })}
                >
                  <MaterialSymbol name={icons[align]} size={16} />
                </button>
              );
            })}
          </div>

          <div className="h-px bg-divider my-1.5 mx-1" />

          {/* Table alignment */}
          <div className="px-3 py-1 text-[11px] font-medium text-default-400 uppercase tracking-wider">
            {t('tableAdvanced.tableAlignment')}
          </div>
          <div className="flex gap-1 px-2 py-1.5">
            {(['left', 'center', 'right'] as const).map((align) => {
              const icons = {
                left: 'format_align_left',
                center: 'format_align_center',
                right: 'format_align_right',
              };
              const isActive = currentJustification === align;
              return (
                <button
                  key={align}
                  type="button"
                  title={t(
                    {
                      left: 'tableAdvanced.alignTableLeft' as const,
                      center: 'tableAdvanced.alignTableCenter' as const,
                      right: 'tableAdvanced.alignTableRight' as const,
                    }[align]
                  )}
                  className={cn(
                    "flex items-center justify-center w-8 h-8 rounded border transition-colors",
                    isActive ? "bg-primary/10 border-primary text-primary" : "border-divider hover:bg-default-100"
                  )}
                  onClick={() =>
                    handleAction({ type: 'tableProperties', props: { justification: align } })
                  }
                >
                  <MaterialSymbol name={icons[align]} size={16} />
                </button>
              );
            })}
          </div>

          <div className="h-px bg-divider my-1.5 mx-1" />

          {/* Other options */}
          {menuItem('headerRow', 'table_rows', t('tableAdvanced.toggleHeaderRow'), {
            type: 'toggleHeaderRow',
          })}
          {menuItem('distribute', 'view_column', t('tableAdvanced.distributeColumns'), {
            type: 'distributeColumns',
          })}
          {menuItem('autoFit', 'fit_width', t('tableAdvanced.autoFit'), {
            type: 'autoFitContents',
          })}
          {menuItem('noWrap', 'wrap_text', t('tableAdvanced.toggleNoWrap'), {
            type: 'toggleNoWrap',
          })}

          <div className="h-px bg-divider my-1.5 mx-1" />

          {menuItem('properties', 'settings', t('tableAdvanced.tableProperties'), {
            type: 'openTableProperties',
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}

export default TableMoreDropdown;

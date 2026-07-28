/**
 * Alignment Dropdown Component (Google Docs style)
 *
 * A single dropdown button for paragraph alignment controls:
 * - Shows current alignment icon + chevron
 * - Opens a floating panel with Left, Center, Right, Justify options
 * - Active option is highlighted
 */

import React, { useState, useCallback } from 'react';
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
  Button,
} from '@heroui/react';
import type { CSSProperties, ReactNode } from 'react';
import type { ParagraphAlignment } from '@/app/components/docx-editor/core/types/document';
import { MaterialSymbol } from './MaterialSymbol';
import { cn } from '../../lib/utils';
import { useTranslation } from '../../i18n';
import type { TranslationKey } from '../../i18n';

// ============================================================================
// TYPES
// ============================================================================

/**
 * Alignment option for the buttons
 */
export interface AlignmentOption {
  /** Alignment value */
  value: ParagraphAlignment;
  /** Display label */
  label: string;
  /** Icon to display */
  icon: ReactNode;
  /** Material symbol icon name */
  iconName: string;
  /** Keyboard shortcut hint */
  shortcut?: string;
  /** Translation key for label */
  labelKey: TranslationKey;
  /** Translation key for shortcut */
  shortcutKey?: TranslationKey;
}

/**
 * Props for the AlignmentButtons component
 */
export interface AlignmentButtonsProps {
  /** Current alignment value */
  value?: ParagraphAlignment;
  /** Callback when alignment is changed */
  onChange?: (alignment: ParagraphAlignment) => void;
  /** Whether the buttons are disabled */
  disabled?: boolean;
  /** Additional CSS class name */
  className?: string;
  /** Additional inline styles */
  style?: CSSProperties;
  /** Show labels next to icons */
  showLabels?: boolean;
  /** Compact mode (smaller buttons) */
  compact?: boolean;
}

/**
 * Props for individual alignment button
 */
export interface AlignmentButtonProps {
  /** Whether the button is active/selected */
  active?: boolean;
  /** Whether the button is disabled */
  disabled?: boolean;
  /** Button title/tooltip */
  title?: string;
  /** Click handler */
  onClick?: () => void;
  /** Button content */
  children: ReactNode;
  /** Additional CSS class name */
  className?: string;
  /** Additional inline styles */
  style?: CSSProperties;
}

// ============================================================================
// ICON SIZE CONSTANT
// ============================================================================

const ICON_SIZE = 20;

// ============================================================================
// ALIGNMENT OPTIONS
// ============================================================================

const ALIGNMENT_OPTIONS: AlignmentOption[] = [
  {
    value: 'left',
    label: 'Align Left',
    labelKey: 'alignment.alignLeft',
    shortcutKey: 'alignment.alignLeftShortcut',
    icon: <MaterialSymbol name="format_align_left" size={ICON_SIZE} />,
    iconName: 'format_align_left',
    shortcut: 'Ctrl+L',
  },
  {
    value: 'center',
    label: 'Center',
    labelKey: 'alignment.center',
    shortcutKey: 'alignment.centerShortcut',
    icon: <MaterialSymbol name="format_align_center" size={ICON_SIZE} />,
    iconName: 'format_align_center',
    shortcut: 'Ctrl+E',
  },
  {
    value: 'right',
    label: 'Align Right',
    labelKey: 'alignment.alignRight',
    shortcutKey: 'alignment.alignRightShortcut',
    icon: <MaterialSymbol name="format_align_right" size={ICON_SIZE} />,
    iconName: 'format_align_right',
    shortcut: 'Ctrl+R',
  },
  {
    value: 'both',
    label: 'Justify',
    labelKey: 'alignment.justify',
    shortcutKey: 'alignment.justifyShortcut',
    icon: <MaterialSymbol name="format_align_justify" size={ICON_SIZE} />,
    iconName: 'format_align_justify',
    shortcut: 'Ctrl+J',
  },
];

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * Alignment dropdown component — single button with popover panel
 */
export function AlignmentButtons({
  value = 'left',
  onChange,
  disabled = false,
}: AlignmentButtonsProps) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

  const handleOptionClick = useCallback(
    (alignment: ParagraphAlignment) => {
      if (!disabled) {
        onChange?.(alignment);
      }
      setIsOpen(false);
    },
    [disabled, onChange]
  );

  // Find the current alignment option for the trigger icon
  const currentOption =
    ALIGNMENT_OPTIONS.find((opt) => opt.value === value) || ALIGNMENT_OPTIONS[0];

  const currentLabel = t(currentOption.labelKey);
  const currentShortcut = currentOption.shortcutKey ? t(currentOption.shortcutKey) : undefined;
  const ariaText = `${currentLabel}${currentShortcut ? ` (${currentShortcut})` : ''}`;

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
      title={ariaText}
      aria-label={ariaText}
    >
      <MaterialSymbol name={currentOption.iconName} size={ICON_SIZE} />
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
          {ALIGNMENT_OPTIONS.map((option) => {
            const isActive = value === option.value;
            const optLabel = t(option.labelKey);
            const optShortcut = option.shortcutKey ? t(option.shortcutKey) : undefined;
            return (
              <button
                key={option.value}
                type="button"
                title={`${optLabel}${optShortcut ? ` (${optShortcut})` : ''}`}
                data-testid={`alignment-${option.value}`}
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

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Get default alignment options
 */
export function getAlignmentOptions(): AlignmentOption[] {
  return [...ALIGNMENT_OPTIONS];
}

/**
 * Check if an alignment value is valid
 */
export function isValidAlignment(value: string): value is ParagraphAlignment {
  return ['left', 'center', 'right', 'both', 'distribute'].includes(value);
}

/**
 * Get alignment label from value
 */
export function getAlignmentLabel(value: ParagraphAlignment): string {
  const option = ALIGNMENT_OPTIONS.find((opt) => opt.value === value);
  return option?.label || 'Left';
}

/**
 * Get alignment icon from value
 */
export function getAlignmentIcon(value: ParagraphAlignment): ReactNode {
  const option = ALIGNMENT_OPTIONS.find((opt) => opt.value === value);
  return option?.icon || <MaterialSymbol name="format_align_left" size={ICON_SIZE} />;
}

/**
 * Get alignment shortcut from value
 */
export function getAlignmentShortcut(value: ParagraphAlignment): string | undefined {
  const option = ALIGNMENT_OPTIONS.find((opt) => opt.value === value);
  return option?.shortcut;
}

/**
 * Get CSS text-align value from OOXML alignment
 */
export function alignmentToCss(alignment: ParagraphAlignment): string {
  switch (alignment) {
    case 'left':
      return 'left';
    case 'center':
      return 'center';
    case 'right':
      return 'right';
    case 'both':
    case 'distribute':
      return 'justify';
    default:
      return 'left';
  }
}

/**
 * Get OOXML alignment value from CSS text-align
 */
export function cssToAlignment(textAlign: string): ParagraphAlignment {
  switch (textAlign) {
    case 'left':
    case 'start':
      return 'left';
    case 'center':
      return 'center';
    case 'right':
    case 'end':
      return 'right';
    case 'justify':
      return 'both';
    default:
      return 'left';
  }
}

/**
 * Cycle to next alignment (left -> center -> right -> justify -> left)
 */
export function cycleAlignment(current: ParagraphAlignment): ParagraphAlignment {
  const order: ParagraphAlignment[] = ['left', 'center', 'right', 'both'];
  const currentIndex = order.indexOf(current);
  const nextIndex = (currentIndex + 1) % order.length;
  return order[nextIndex];
}

/**
 * Handle keyboard shortcut for alignment
 * Returns the alignment if matched, undefined otherwise
 */
export function handleAlignmentShortcut(
  event: KeyboardEvent | React.KeyboardEvent
): ParagraphAlignment | undefined {
  if (!event.ctrlKey && !event.metaKey) {
    return undefined;
  }

  const key = event.key.toLowerCase();

  switch (key) {
    case 'l':
      return 'left';
    case 'e':
      return 'center';
    case 'r':
      return 'right';
    case 'j':
      return 'both';
    default:
      return undefined;
  }
}

// ============================================================================
// EXPORTS
// ============================================================================

export default AlignmentButtons;

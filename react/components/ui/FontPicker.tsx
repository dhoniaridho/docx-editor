/**
 * Font Picker Component (Radix UI)
 *
 * A dropdown selector for choosing font families using Radix Select.
 */

import * as React from 'react';
import {
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
  DropdownSection,
  Button,
} from '@heroui/react';
import { cn } from '../../lib/utils';
import { useTranslation } from '../../i18n';
import { MaterialSymbol } from './MaterialSymbol';

// ============================================================================
// TYPES
// ============================================================================

export interface FontOption {
  name: string;
  fontFamily: string;
  category?: 'sans-serif' | 'serif' | 'monospace' | 'other';
}

export interface FontPickerProps {
  value?: string;
  onChange?: (fontFamily: string) => void;
  fonts?: FontOption[];
  disabled?: boolean;
  className?: string;
  placeholder?: string;
  width?: number | string;
  showPreview?: boolean;
}

// ============================================================================
// DEFAULT FONTS
// ============================================================================

const DEFAULT_FONTS: FontOption[] = [
  // Sans-serif
  { name: 'Arial', fontFamily: 'Arial, Helvetica, sans-serif', category: 'sans-serif' },
  { name: 'Calibri', fontFamily: '"Calibri", Arial, sans-serif', category: 'sans-serif' },
  { name: 'Helvetica', fontFamily: 'Helvetica, Arial, sans-serif', category: 'sans-serif' },
  { name: 'Inter', fontFamily: '"Inter", sans-serif', category: 'sans-serif' },
  { name: 'Outfit', fontFamily: '"Outfit", sans-serif', category: 'sans-serif' },
  { name: 'Open Sans', fontFamily: '"Open Sans", sans-serif', category: 'sans-serif' },
  { name: 'Roboto', fontFamily: 'Roboto, sans-serif', category: 'sans-serif' },
  { name: 'Lato', fontFamily: '"Lato", sans-serif', category: 'sans-serif' },
  { name: 'Montserrat', fontFamily: '"Montserrat", sans-serif', category: 'sans-serif' },
  { name: 'Poppins', fontFamily: '"Poppins", sans-serif', category: 'sans-serif' },
  { name: 'Source Sans Pro', fontFamily: '"Source Sans Pro", sans-serif', category: 'sans-serif' },
  { name: 'Verdana', fontFamily: 'Verdana, Geneva, sans-serif', category: 'sans-serif' },
  { name: 'Tahoma', fontFamily: 'Tahoma, Geneva, sans-serif', category: 'sans-serif' },
  
  // Serif
  { name: 'Times New Roman', fontFamily: '"Times New Roman", Times, serif', category: 'serif' },
  { name: 'Georgia', fontFamily: 'Georgia, serif', category: 'serif' },
  { name: 'Cambria', fontFamily: 'Cambria, Georgia, serif', category: 'serif' },
  { name: 'Garamond', fontFamily: 'Garamond, serif', category: 'serif' },
  { name: 'Playfair Display', fontFamily: '"Playfair Display", serif', category: 'serif' },
  { name: 'Merriweather', fontFamily: '"Merriweather", serif', category: 'serif' },
  { name: 'Lora', fontFamily: '"Lora", serif', category: 'serif' },
  { name: 'Libre Baskerville', fontFamily: '"Libre Baskerville", serif', category: 'serif' },
  
  // Monospace
  { name: 'Courier New', fontFamily: '"Courier New", Courier, monospace', category: 'monospace' },
  { name: 'Consolas', fontFamily: 'Consolas, monospace', category: 'monospace' },
  { name: 'Fira Code', fontFamily: '"Fira Code", monospace', category: 'monospace' },
  { name: 'Source Code Pro', fontFamily: '"Source Code Pro", monospace', category: 'monospace' },
  { name: 'JetBrains Mono', fontFamily: '"JetBrains Mono", monospace', category: 'monospace' },
];

// ============================================================================
// COMPONENT
// ============================================================================

export function FontPicker({
  value,
  onChange,
  fonts = DEFAULT_FONTS,
  disabled = false,
  className,
  placeholder = 'Arial',
  width = 120,
  showPreview = true,
}: FontPickerProps) {
  const { t } = useTranslation();
  // Find current font name for display
  const displayValue = React.useMemo(() => {
    if (!value) return placeholder;
    const font = fonts.find((f) => {
      const v = value.toLowerCase().replace(/['"]/g, '').split(',')[0].trim();
      const fv = f.fontFamily.toLowerCase().replace(/['"]/g, '').split(',')[0].trim();
      return fv === v || f.name.toLowerCase() === v;
    });
    return font?.name || value;
  }, [value, fonts, placeholder]);

  const handleValueChange = React.useCallback(
    (newValue: string) => {
      const font = fonts.find((f) => f.name === newValue);
      if (font) {
        onChange?.(font.fontFamily);
      }
    },
    [onChange, fonts]
  );

  // Group fonts by category
  const groupedFonts = React.useMemo(() => {
    const groups: Record<string, FontOption[]> = {
      'sans-serif': [],
      serif: [],
      monospace: [],
      other: [],
    };
    fonts.forEach((font) => {
      const category = font.category || 'other';
      groups[category].push(font);
    });
    return groups;
  }, [fonts]);

  return (
    <Dropdown placement="bottom-start" radius="md" className="ep-root">
      <DropdownTrigger>
        <Button
          variant="bordered"
          size="sm"
          radius="sm"
          isDisabled={disabled}
          className={cn(
            'h-8 min-w-[80px] px-2 flex justify-between',
            'bg-white/50 dark:bg-white/5 border-default-200 hover:border-default-400',
            'dark:text-default-700 dark:border-white/10',
            className
          )}
          style={{ minWidth: typeof width === 'number' ? `${width}px` : width }}
          endContent={<MaterialSymbol name="arrow_drop_down" size={16} className="text-default-400" />}
          onMouseDown={(e) => e.preventDefault()}
          aria-label={t('font.selectAriaLabel')}
        >
          <span className="truncate">{displayValue}</span>
        </Button>
      </DropdownTrigger>
      <DropdownMenu
        aria-label={t('font.selectAriaLabel')}
        variant="flat"
        disallowEmptySelection
        selectionMode="single"
        selectedKeys={value ? [value] : []}
        onSelectionChange={(keys) => {
          const selected = Array.from(keys)[0] as string;
          if (selected) {
             const font = fonts.find(f => f.name === selected || f.fontFamily === selected);
             if (font) onChange?.(font.fontFamily);
          }
        }}
        className="max-h-[300px] overflow-y-auto"
      >
        {groupedFonts['sans-serif'].length > 0 ? (
          <DropdownSection title={t('font.sansSerif')}>
            {groupedFonts['sans-serif'].map((font) => (
              <DropdownItem
                key={font.name}
                style={showPreview ? { fontFamily: font.fontFamily } : undefined}
              >
                {font.name}
              </DropdownItem>
            ))}
          </DropdownSection>
        ) : (null as any)}
        {groupedFonts['serif'].length > 0 ? (
          <DropdownSection title={t('font.serif')}>
            {groupedFonts['serif'].map((font) => (
              <DropdownItem
                key={font.name}
                style={showPreview ? { fontFamily: font.fontFamily } : undefined}
              >
                {font.name}
              </DropdownItem>
            ))}
          </DropdownSection>
        ) : (null as any)}
        {groupedFonts['monospace'].length > 0 ? (
          <DropdownSection title={t('font.monospace')}>
            {groupedFonts['monospace'].map((font) => (
              <DropdownItem
                key={font.name}
                style={showPreview ? { fontFamily: font.fontFamily } : undefined}
              >
                {font.name}
              </DropdownItem>
            ))}
          </DropdownSection>
        ) : (null as any)}
        {groupedFonts['other'].length > 0 ? (
          <DropdownSection>
            {groupedFonts['other'].map((font) => (
              <DropdownItem
                key={font.name}
                style={showPreview ? { fontFamily: font.fontFamily } : undefined}
              >
                {font.name}
              </DropdownItem>
            ))}
          </DropdownSection>
        ) : (null as any)}
      </DropdownMenu>
    </Dropdown>
  );
}

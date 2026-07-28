import { useState, useCallback, useMemo, useEffect } from 'react';
import type { CSSProperties } from 'react';
import type { ColorValue, Theme, ThemeColorScheme } from '@/app/components/docx-editor/core/types/document';
import {
  generateThemeTintShadeMatrix,
  resolveColor,
  resolveColorToHex,
  resolveHighlightColor,
} from '@/app/components/docx-editor/core/utils/colorResolver';
import type { ThemeMatrixCell } from '@/app/components/docx-editor/core/utils/colorResolver';
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
  Button,
  Input,
} from '@heroui/react';
import { MaterialSymbol } from './MaterialSymbol';
import { useTranslation } from '../../i18n';
import type { TranslationKey } from '../../i18n';
import { cn } from '../../lib/utils';

// ============================================================================
// TYPES
// ============================================================================

export type AdvancedColorPickerMode = 'text' | 'highlight' | 'border';

export interface AdvancedColorPickerProps {
  mode: AdvancedColorPickerMode;
  value?: ColorValue | string;
  onChange?: (color: ColorValue | string) => void;
  theme?: Theme | null;
  disabled?: boolean;
  className?: string;
  style?: CSSProperties;
  title?: string;
  /** Override the default icon for the mode */
  icon?: string;
  /** Override the auto/no-color button label */
  autoLabel?: string;
}

// ============================================================================
// CONSTANTS
// ============================================================================

const STANDARD_COLORS: Array<{ name: string; nameKey: TranslationKey; hex: string }> = [
  { name: 'Dark Red', nameKey: 'colorPicker.colors.darkRed', hex: 'C00000' },
  { name: 'Red', nameKey: 'colorPicker.colors.red', hex: 'FF0000' },
  { name: 'Orange', nameKey: 'colorPicker.colors.orange', hex: 'FFC000' },
  { name: 'Yellow', nameKey: 'colorPicker.colors.yellow', hex: 'FFFF00' },
  { name: 'Light Green', nameKey: 'colorPicker.colors.lightGreen', hex: '92D050' },
  { name: 'Green', nameKey: 'colorPicker.colors.green', hex: '00B050' },
  { name: 'Light Blue', nameKey: 'colorPicker.colors.lightBlue', hex: '00B0F0' },
  { name: 'Blue', nameKey: 'colorPicker.colors.blue', hex: '0070C0' },
  { name: 'Dark Blue', nameKey: 'colorPicker.colors.darkBlue', hex: '002060' },
  { name: 'Purple', nameKey: 'colorPicker.colors.purple', hex: '7030A0' },
];

const CELL_SIZE = 18;
const GAP = 2;

// ============================================================================
// STYLES
// ============================================================================

const S_CONTAINER: CSSProperties = {
  position: 'relative',
  display: 'inline-block',
};

const S_BUTTON: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '40px',
  height: '32px',
  padding: '2px 6px',
  border: 'none',
  borderRadius: '4px',
  backgroundColor: 'transparent',
  cursor: 'pointer',
  transition: 'background-color 0.1s',
  color: 'var(--doc-text-muted)',
};

const S_DROPDOWN: CSSProperties = {
  padding: '10px',
  backgroundColor: 'var(--doc-bg-input, #fff)',
  border: '1px solid var(--doc-border, #d0d0d0)',
  borderRadius: '6px',
  boxShadow: '0 4px 16px rgba(0, 0, 0, 0.15)',
  width: 'auto',
};

const S_SECTION_LABEL: CSSProperties = {
  fontSize: '11px',
  color: 'var(--doc-text-muted, #666)',
  marginBottom: '4px',
  fontWeight: 500,
};

const S_DIVIDER: CSSProperties = {
  height: '1px',
  backgroundColor: 'var(--doc-border, #e0e0e0)',
  margin: '8px 0',
};

const S_GRID: CSSProperties = {
  display: 'grid',
  gap: `${GAP}px`,
};

const S_CELL: CSSProperties = {
  width: `${CELL_SIZE}px`,
  height: `${CELL_SIZE}px`,
  border: '1px solid #c0c0c0',
  borderRadius: '2px',
  cursor: 'pointer',
  padding: 0,
  transition: 'transform 0.1s, border-color 0.1s',
};

const S_CELL_HOVER: CSSProperties = {
  ...S_CELL,
  transform: 'scale(1.15)',
  borderColor: '#333',
  zIndex: 1,
};

const S_CELL_SELECTED: CSSProperties = {
  ...S_CELL,
  borderWidth: '2px',
  borderColor: '#0066cc',
  boxShadow: '0 0 0 1px #0066cc',
};

const S_AUTO_BUTTON: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  width: '100%',
  padding: '5px 8px',
  border: '1px solid var(--doc-border, #d0d0d0)',
  borderRadius: '4px',
  backgroundColor: 'var(--doc-bg-input, #fff)',
  cursor: 'pointer',
  fontSize: '12px',
  color: 'var(--doc-text, #333)',
};

const S_CUSTOM_ROW: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '6px',
};

const S_HEX_INPUT: CSSProperties = {
  width: '70px',
  height: '24px',
  padding: '2px 6px',
  border: '1px solid var(--doc-border, #ccc)',
  borderRadius: '3px',
  fontSize: '12px',
  backgroundColor: 'var(--doc-bg-input, #fff)',
  color: 'var(--doc-text, #333)',
};

const S_APPLY_BTN: CSSProperties = {
  height: '24px',
  padding: '0 10px',
  border: '1px solid var(--doc-border, #ccc)',
  borderRadius: '3px',
  backgroundColor: 'var(--doc-bg-hover, #f5f5f5)',
  fontSize: '12px',
  cursor: 'pointer',
  color: 'var(--doc-text, #333)',
};

const S_COLOR_BAR: CSSProperties = {
  width: '16px',
  height: '4px',
  borderRadius: '1px',
  marginTop: '-2px',
};

// ============================================================================
// HELPERS
// ============================================================================

function resolveCurrentColor(
  value: ColorValue | string | undefined,
  mode: AdvancedColorPickerMode,
  theme: Theme | null | undefined
): string {
  if (!value) {
    return mode === 'text' || mode === 'border' ? '#000000' : 'transparent';
  }
  if (typeof value === 'string') {
    if (mode === 'highlight') {
      // Try OOXML named color first, then treat as hex
      const resolved = resolveHighlightColor(value);
      if (resolved) return resolved;
      if (value === 'none') return 'transparent';
      return value.startsWith('#') ? value : `#${value}`;
    }
    return value.startsWith('#') ? value : `#${value}`;
  }
  return resolveColor(value, theme);
}

/** Returns true if the hex color (e.g. "#F8FAFC") is very light and needs a border to be visible. */
function isLightColor(hex: string): boolean {
  const h = hex.replace(/^#/, '');
  if (h.length !== 6) return false;
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  // Perceived luminance — threshold at ~90% white
  return (r * 299 + g * 587 + b * 114) / 1000 > 230;
}

function isSelectedCell(
  value: ColorValue | string | undefined,
  cellHex: string,
  theme: Theme | null | undefined
): boolean {
  if (!value) return false;
  const resolved =
    typeof value === 'string'
      ? value.replace(/^#/, '').toUpperCase()
      : resolveColorToHex(value, theme);
  return resolved === cellHex.toUpperCase();
}

// ============================================================================
// SUBCOMPONENTS
// ============================================================================

function ThemeColorMatrix({
  matrix,
  selectedColor,
  theme,
  onSelect,
}: {
  matrix: ThemeMatrixCell[][];
  selectedColor?: ColorValue | string;
  theme?: Theme | null;
  onSelect: (cell: ThemeMatrixCell) => void;
}) {
  const [hovered, setHovered] = useState<string | null>(null);

  return (
    <div style={{ ...S_GRID, gridTemplateColumns: `repeat(10, ${CELL_SIZE}px)` }}>
      {matrix.flatMap((row, ri) =>
        row.map((cell, ci) => {
          const key = `${ri}-${ci}`;
          const isHov = hovered === key;
          const isSel = isSelectedCell(selectedColor, cell.hex, theme);
          return (
            <button
              key={key}
              type="button"
              style={{
                ...(isSel ? S_CELL_SELECTED : isHov ? S_CELL_HOVER : S_CELL),
                backgroundColor: `#${cell.hex}`,
              }}
              title={cell.label}
              aria-label={cell.label}
              aria-selected={isSel}
              onClick={() => onSelect(cell)}
              onMouseDown={(e) => e.preventDefault()}
              onMouseEnter={() => setHovered(key)}
              onMouseLeave={() => setHovered(null)}
            />
          );
        })
      )}
    </div>
  );
}

function StandardColorRow({
  selectedColor,
  theme,
  onSelect,
}: {
  selectedColor?: ColorValue | string;
  theme?: Theme | null;
  onSelect: (hex: string) => void;
}) {
  const [hovered, setHovered] = useState<number | null>(null);
  const { t } = useTranslation();

  return (
    <div style={{ ...S_GRID, gridTemplateColumns: `repeat(10, ${CELL_SIZE}px)` }}>
      {STANDARD_COLORS.map((c, i) => {
        const isHov = hovered === i;
        const isSel = isSelectedCell(selectedColor, c.hex, theme);
        const displayName = t(c.nameKey);
        return (
          <button
            key={c.hex}
            type="button"
            style={{
              ...(isSel ? S_CELL_SELECTED : isHov ? S_CELL_HOVER : S_CELL),
              backgroundColor: `#${c.hex}`,
            }}
            title={displayName}
            aria-label={displayName}
            aria-selected={isSel}
            onClick={() => onSelect(c.hex)}
            onMouseDown={(e) => e.preventDefault()}
            onMouseEnter={() => setHovered(i)}
            onMouseLeave={() => setHovered(null)}
          />
        );
      })}
    </div>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export function AdvancedColorPicker({
  mode,
  value,
  onChange,
  theme,
  disabled = false,
  className,
  style,
  title,
  icon: iconOverride,
  autoLabel,
}: AdvancedColorPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [customHex, setCustomHex] = useState('');
  const { t } = useTranslation();

  const colorScheme: ThemeColorScheme | null = theme?.colorScheme ?? null;
  const matrix = useMemo(() => generateThemeTintShadeMatrix(colorScheme), [colorScheme]);

  const resolvedColor = useMemo(
    () => resolveCurrentColor(value, mode, theme),
    [value, mode, theme]
  );

  // --- Handlers ---

  const handleThemeCellSelect = useCallback(
    (cell: ThemeMatrixCell) => {
      if (mode === 'highlight') {
        // Highlight mode: emit hex string (the highlight mark supports any color)
        onChange?.(cell.hex);
      } else {
        const colorValue: ColorValue = {
          themeColor: cell.themeSlot,
          rgb: cell.hex,
        };
        if (cell.tint) colorValue.themeTint = cell.tint;
        if (cell.shade) colorValue.themeShade = cell.shade;
        onChange?.(colorValue);
      }
      setIsOpen(false);
    },
    [mode, onChange]
  );

  const handleStandardColorSelect = useCallback(
    (hex: string) => {
      if (mode === 'highlight') {
        onChange?.(hex);
      } else {
        onChange?.({ rgb: hex });
      }
      setIsOpen(false);
    },
    [mode, onChange]
  );

  const handleAutomatic = useCallback(() => {
    if (mode === 'highlight') {
      onChange?.('none');
    } else {
      onChange?.({ auto: true });
    }
    setIsOpen(false);
  }, [mode, onChange]);

  const handleCustomApply = useCallback(() => {
    const hex = customHex.replace(/^#/, '').toUpperCase();
    if (/^[0-9A-F]{6}$/i.test(hex)) {
      if (mode === 'highlight') {
        onChange?.(hex);
      } else {
        onChange?.({ rgb: hex });
      }
      setIsOpen(false);
      setCustomHex('');
    }
  }, [mode, customHex, onChange]);

  const defaultTitle =
    mode === 'text'
      ? t('formattingBar.fontColor')
      : mode === 'highlight'
        ? t('formattingBar.highlightColor')
        : t('table.borderColor');

  const iconName =
    iconOverride ??
    (mode === 'text'
      ? 'format_color_text'
      : mode === 'highlight'
        ? 'ink_highlighter'
        : 'border_color');

  const trigger = (
    <Button
      variant="light"
      size="sm"
      radius="sm"
      isDisabled={disabled}
      className={cn(
        'h-8 w-10 min-w-0 p-0 flex flex-col items-center justify-center gap-0',
        isOpen ? 'bg-default-100 text-primary' : 'text-default-500 hover:bg-default-100'
      )}
      title={title || defaultTitle}
      aria-label={title || defaultTitle}
    >
      <div className="flex flex-col items-center gap-0">
        <MaterialSymbol name={iconName} size={18} />
        <div
          className="w-4 h-1 rounded-[1px] -mt-0.5"
          style={{
            backgroundColor: resolvedColor === 'transparent' ? '#fff' : resolvedColor,
            outline:
              resolvedColor === 'transparent' || isLightColor(resolvedColor)
                ? '1px solid var(--doc-border-dark)'
                : 'none',
          }}
        />
      </div>
      <MaterialSymbol name="arrow_drop_down" size={14} className="absolute bottom-0.5 right-0.5 opacity-50" />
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
      <PopoverContent className="p-3 bg-content1 border border-divider shadow-lg">
        <div 
          className="flex flex-col gap-2"
          onMouseDown={(e) => {
            // Prevent focus steal for non-input elements
            if ((e.target as HTMLElement).tagName !== 'INPUT') {
              e.preventDefault();
            }
          }}
        >
          {/* All modes share the same layout */}
          <>
            <button
              type="button"
              className="flex items-center gap-2 w-full px-2 py-1.5 rounded-md border border-divider hover:bg-default-100 transition-colors text-sm"
              onClick={handleAutomatic}
            >
              {mode === 'highlight' ? (
                <span
                  className="inline-block w-4 h-4 border border-divider rounded-sm relative bg-white"
                >
                  <span
                    className="absolute top-1/2 left-[-1px] right-[-1px] h-0.5 bg-danger -rotate-45"
                  />
                </span>
              ) : (
                <span
                  className="inline-block w-4 h-4 bg-black rounded-sm"
                />
              )}
              {autoLabel ??
                (mode === 'highlight' ? t('colorPicker.noColor') : t('colorPicker.automatic'))}
            </button>
            <div className="h-px bg-divider my-0.5" />
            <div className="text-[11px] font-medium text-default-500">{t('colorPicker.themeColors')}</div>
            <ThemeColorMatrix
              matrix={matrix}
              selectedColor={value}
              theme={theme}
              onSelect={handleThemeCellSelect}
            />
            <div className="h-px bg-divider my-0.5" />
            <div className="text-[11px] font-medium text-default-500">{t('colorPicker.standardColors')}</div>
            <StandardColorRow
              selectedColor={value}
              theme={theme}
              onSelect={handleStandardColorSelect}
            />
            <div className="h-px bg-divider my-0.5" />
            <div className="text-[11px] font-medium text-default-500">{t('colorPicker.customColor')}</div>
            <div className="flex items-center gap-2">
              <div className="relative flex-1 flex items-center">
                <Input
                  size="sm"
                  variant="bordered"
                  value={customHex}
                  startContent={<span className="text-default-400 text-sm">#</span>}
                  onChange={(e) =>
                    setCustomHex(e.target.value.replace(/[^0-9A-Fa-f]/g, '').slice(0, 6))
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleCustomApply();
                  }}
                  onMouseDown={(e) => e.stopPropagation()}
                  placeholder="FF0000"
                  classNames={{
                    input: "pl-1 h-8 min-h-0",
                    inputWrapper: "h-8 min-h-0 border-default-200"
                  }}
                />
              </div>
              <Button
                size="sm"
                variant="flat"
                className="h-8 min-w-0"
                isDisabled={!/^[0-9A-Fa-f]{6}$/.test(customHex)}
                onPress={handleCustomApply}
              >
                {t('common.apply')}
              </Button>
            </div>
          </>
        </div>
      </PopoverContent>
    </Popover>
  );
}

export default AdvancedColorPicker;

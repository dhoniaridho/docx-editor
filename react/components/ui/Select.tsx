/**
 * Select Component (HeroUI)
 * 
 * A modern select dropdown using HeroUI (@heroui/react) Dropdown.
 * This implementation follows HeroUI's strict child requirements.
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
import { MaterialSymbol } from './MaterialSymbol';

export interface SelectProps {
  value?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  children: React.ReactNode;
}

const SelectContext = React.createContext<{
  value?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
}>({});

/**
 * Select component - acts as a context provider and wraps the HeroUI Dropdown.
 */
const Select = ({ value, onValueChange, disabled, children }: SelectProps) => {
  return (
    <SelectContext.Provider value={{ value, onValueChange, disabled }}>
      <Dropdown placement="bottom-start" radius="md" className="ep-root">
        {children as any}
      </Dropdown>
    </SelectContext.Provider>
  );
};

/**
 * SelectTrigger - wraps DropdownTrigger.
 */
const SelectTrigger = ({ className, children, style, ...props }: any) => {
  const { disabled } = React.useContext(SelectContext);
  return (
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
        style={style}
        endContent={<MaterialSymbol name="arrow_drop_down" size={16} className="text-default-400" />}
        onMouseDown={(e) => e.preventDefault()}
        {...props}
      >
        <span className="truncate">{children}</span>
      </Button>
    </DropdownTrigger>
  );
};

const SelectValue = ({ children, ...props }: any) => <>{children}</>;

/**
 * SelectContent - wraps DropdownMenu.
 */
const SelectContent = ({ children, className, ...props }: any) => {
  const { value, onValueChange } = React.useContext(SelectContext);

  return (
    <DropdownMenu
      aria-label="Select options"
      variant="flat"
      disallowEmptySelection
      selectionMode="single"
      selectedKeys={value ? [value] : []}
      onSelectionChange={(keys) => {
        const selected = Array.from(keys)[0] as string;
        if (selected) onValueChange?.(selected);
      }}
      className={cn('min-w-[150px]', className)}
      {...props}
    >
      {children}
    </DropdownMenu>
  );
};

// Use DropdownItem directly to preserve HeroUI's collection logic (getCollectionNode)
const SelectItem = DropdownItem;
const SelectGroup = DropdownSection;

const SelectLabel = () => null;
const SelectSeparator = () => null;

export {
  Select,
  SelectGroup,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectLabel,
  SelectItem,
  SelectSeparator,
};

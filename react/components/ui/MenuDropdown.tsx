/**
 * MenuDropdown — a reusable dropdown menu with text label trigger
 *
 * Uses HeroUI (@heroui/react) for modern, accessible dropdowns.
 */

import * as React from 'react';
import {
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
  Button,
} from '@heroui/react';
import { MaterialSymbol } from './MaterialSymbol';
import type { ReactNode } from 'react';

export interface MenuItem {
  icon?: string;
  label: string;
  shortcut?: string;
  onClick?: () => void;
  disabled?: boolean;
  /** Custom content to render instead of a simple menu item */
  customContent?: ReactNode;
  /** Submenu content that appears to the right on hover */
  submenuContent?: (closeMenu: () => void) => ReactNode;
}

export interface MenuSeparator {
  type: 'separator';
}

export type MenuEntry = MenuItem | MenuSeparator;

interface MenuDropdownProps {
  label: string;
  items: MenuEntry[];
  disabled?: boolean;
}

export function MenuDropdown({ label, items, disabled }: MenuDropdownProps) {
  const [isOpen, setIsOpen] = React.useState(false);

  const renderItem = (entry: MenuEntry, i: number, close: () => void) => {
    if ('type' in entry && entry.type === 'separator') {
      return <DropdownItem key={`sep-${i}`} isReadOnly className="p-0 h-px bg-divider" />;
    }

    const item = entry as MenuItem;
    
    if (item.customContent) {
      return (
        <DropdownItem key={item.label} isReadOnly textValue={item.label}>
          {item.customContent}
        </DropdownItem>
      );
    }

    if (item.submenuContent) {
      return (
        <DropdownItem
          key={item.label}
          startContent={item.icon && <MaterialSymbol name={item.icon} size={18} />}
          endContent={<MaterialSymbol name="keyboard_arrow_right" size={16} />}
          textValue={item.label}
          onPress={(e) => {
             // Prevent automatic closing if clicking inside the submenu
             // e.continuePropagation(); 
          }}
        >
          <div className="flex flex-col">
            <span className="font-medium text-sm">{item.label}</span>
            <div className="mt-2 p-2 border border-divider rounded-lg bg-content1 shadow-sm" onClick={(e) => e.stopPropagation()}>
              {item.submenuContent(close)}
            </div>
          </div>
        </DropdownItem>
      );
    }

    return (
      <DropdownItem
        key={item.label}
        startContent={item.icon && <MaterialSymbol name={item.icon} size={18} />}
        endContent={item.shortcut && <span className="text-tiny text-default-400">{item.shortcut}</span>}
        onPress={() => {
          item.onClick?.();
          close();
        }}
        isDisabled={item.disabled}
        textValue={item.label}
      >
        {item.label}
      </DropdownItem>
    );
  };

  return (
    <Dropdown 
      placement="bottom-start" 
      radius="sm" 
      isOpen={isOpen} 
      onOpenChange={setIsOpen}
    >
      <DropdownTrigger>
        <Button
          variant="light"
          size="sm"
          radius="sm"
          isDisabled={disabled}
          className="h-7 px-2 min-w-0 text-sm font-normal text-default-700 hover:bg-default-100 dark:text-default-600 dark:hover:bg-default-50"
          endContent={<MaterialSymbol name="arrow_drop_down" size={16} />}
        >
          {label}
        </Button>
      </DropdownTrigger>
      <DropdownMenu aria-label={`${label} menu`} variant="flat">
        {items.map((item, i) => renderItem(item, i, () => setIsOpen(false)))}
      </DropdownMenu>
    </Dropdown>
  );
}



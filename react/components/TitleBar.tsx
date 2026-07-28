/**
 * TitleBar and sub-components for the Google Docs-style 2-level toolbar.
 * 
 * Redesigned for Xignature (Clean & Modern Concept).
 */

import React, { useCallback, Children, isValidElement } from "react";
import type { ReactNode } from "react";
import { MenuDropdown } from "./ui/MenuDropdown";
import { TableGridInline } from "./ui/TableGridInline";
import { useEditorToolbar } from "./EditorToolbarContext";
import type { FormattingAction } from "./Toolbar";
import { useTranslation } from "../i18n";
import { Input, Button } from "@heroui/react";

// ============================================================================
// Premium Doc Icon
// ============================================================================

function PremiumDocIcon() {
  return (
    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shadow-sm border border-primary/20">
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M14 2H6C4.9 2 4 2.9 4 4V20C4 21.1 4.9 22 6 22H18C19.1 22 20 21.1 20 20V8L14 2Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M14 2V8H20"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M16 13H8"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M16 17H8"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M10 9H8"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

// ============================================================================
// Logo
// ============================================================================

export interface LogoProps {
  children: ReactNode;
}

export function Logo({ children }: LogoProps) {
  return <div className="flex items-center flex-shrink-0 transition-transform hover:scale-105 duration-200">{children}</div>;
}

// ============================================================================
// DocumentName
// ============================================================================

export interface DocumentNameProps {
  value: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  editable?: boolean;
}

function stripExtension(name: string): string {
  return name.replace(/\.docx$/i, "");
}

export function DocumentName({
  value,
  onChange,
  placeholder,
  editable = true,
}: DocumentNameProps) {
  const { t } = useTranslation();
  const resolvedPlaceholder = placeholder ?? t("titleBar.untitled");
  const displayName = stripExtension(value) ?? "";

  if (!editable) {
    return (
      <span className="text-lg font-bold text-slate-900 px-2 py-0 min-w-[100px] max-w-[400px] truncate leading-tight">
        {displayName || resolvedPlaceholder}
      </span>
    );
  }
  return (
    <Input
      variant="flat"
      size="sm"
      radius="lg"
      fullWidth={false}
      value={displayName}
      onChange={(e) => {
        const raw = e.target.value;
        onChange?.(raw.endsWith(".docx") ? raw : raw + ".docx");
      }}
      placeholder={resolvedPlaceholder}
      classNames={{
        base: "max-w-[400px]",
        mainWrapper: "h-8",
        inputWrapper: "h-8 min-h-unit-8 bg-transparent hover:bg-default-100/50 focus-within:bg-default-100 border-none shadow-none transition-all duration-200",
        input: "text-lg font-bold text-slate-900",
      }}
      aria-label={t("titleBar.documentNameAriaLabel")}
    />
  );
}

// ============================================================================
// TitleBarRight
// ============================================================================

export interface TitleBarRightProps {
  children: ReactNode;
}

export function TitleBarRight({ children }: TitleBarRightProps) {
  return (
    <div className="flex items-center gap-3 ml-auto flex-shrink-0">
      {children}
    </div>
  );
}

// ============================================================================
// MenuBar
// ============================================================================

export function MenuBar() {
  const { t } = useTranslation();
  const ctx = useEditorToolbar();
  const {
    disabled = false,
    onFormat,
    onPrint,
    showPrintButton = true,
    onPageSetup,
    onInsertImage,
    onInsertTable,
    showTableInsert = true,
    onInsertPageBreak,
    onInsertTOC,
    onRefocusEditor,
    onOpen,
  } = ctx;

  const handleFormat = useCallback(
    (action: FormattingAction) => {
      if (!disabled && onFormat) {
        onFormat(action);
      }
    },
    [disabled, onFormat],
  );

  const handleTableInsert = useCallback(
    (rows: number, columns: number) => {
      if (!disabled && onInsertTable) {
        onInsertTable(rows, columns);
        requestAnimationFrame(() => onRefocusEditor?.());
      }
    },
    [disabled, onInsertTable, onRefocusEditor],
  );

  const hasFileMenu = (showPrintButton && onPrint) || onPageSetup || onOpen;

  return (
    <div
      className="flex items-center gap-1 mt-0.5"
      role="menubar"
      aria-label={t("titleBar.menuBarAriaLabel")}
    >
      {/* File Menu */}
      {hasFileMenu && (
        <MenuDropdown
          label={t("toolbar.file")}
          disabled={disabled}
          items={[
            ...(onOpen
              ? [
                  {
                    icon: "file_open",
                    label: t("toolbar.open"),
                    shortcut: t("toolbar.openShortcut"),
                    onClick: onOpen,
                  },
                ]
              : []),
            ...(showPrintButton && onPrint
              ? [
                  {
                    icon: "print",
                    label: t("toolbar.print"),
                    shortcut: t("toolbar.printShortcut"),
                    onClick: onPrint,
                  },
                ]
              : []),
            ...(onPageSetup
              ? [
                  {
                    icon: "settings",
                    label: t("toolbar.pageSetup"),
                    onClick: onPageSetup,
                  },
                ]
              : []),
          ]}
        />
      )}

      {/* Format Menu */}
      <MenuDropdown
        label={t("toolbar.format")}
        disabled={disabled}
        items={[
          {
            icon: "format_textdirection_l_to_r",
            label: t("toolbar.leftToRight"),
            onClick: () => handleFormat("setLtr"),
          },
          {
            icon: "format_textdirection_r_to_l",
            label: t("toolbar.rightToLeft"),
            onClick: () => handleFormat("setRtl"),
          },
        ]}
      />

      {/* Insert Menu */}
      <MenuDropdown
        label={t("toolbar.insert")}
        disabled={disabled}
        items={[
          ...(onInsertImage
            ? [
                {
                  icon: "image",
                  label: t("toolbar.image"),
                  onClick: onInsertImage,
                }
              ]
            : []),
          ...(showTableInsert && onInsertTable
            ? [
                {
                  icon: "grid_on",
                  label: t("toolbar.table"),
                  submenuContent: (closeMenu: () => void) => (
                    <TableGridInline
                      onInsert={(rows: number, cols: number) => {
                        handleTableInsert(rows, cols);
                        closeMenu();
                      }}
                    />
                  ),
                }
              ]
            : []),
          ...(onInsertImage || (showTableInsert && onInsertTable)
            ? [{ type: "separator" as const }]
            : []),
          {
            icon: "page_break",
            label: t("toolbar.pageBreak"),
            onClick: onInsertPageBreak,
            disabled: !onInsertPageBreak,
          },
          {
            icon: "format_list_numbered",
            label: t("toolbar.tableOfContents"),
            onClick: onInsertTOC,
            disabled: !onInsertTOC,
          },
        ]}
      />
    </div>
  );
}

// ============================================================================
// TitleBar
// ============================================================================

export interface TitleBarProps {
  children: ReactNode;
}

export function TitleBar({ children }: TitleBarProps) {
  let logoItem: ReactNode = null;
  let rightItem: ReactNode = null;
  const middleTopItems: ReactNode[] = [];
  const menuBarItems: ReactNode[] = [];

  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return;
    if (child.type === Logo) {
      logoItem = child;
    } else if (child.type === TitleBarRight) {
      rightItem = child;
    } else if (child.type === MenuBar) {
      menuBarItems.push(child);
    } else {
      middleTopItems.push(child);
    }
  });

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    const isInteractive =
      target.tagName === "INPUT" ||
      target.tagName === "TEXTAREA" ||
      target.tagName === "SELECT" ||
      target.tagName === "OPTION" ||
      target.closest("button");

    if (!isInteractive) {
      e.preventDefault();
    }
  }, []);

  return (
    <div
      className="flex items-stretch bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md sticky top-0 z-50 border-b border-default-100 dark:border-default-50 px-4 py-2"
      onMouseDown={handleMouseDown}
      data-testid="title-bar"
    >
      {/* Left: Logo */}
      <div className="flex items-center flex-shrink-0 mr-3">
        {logoItem || <PremiumDocIcon />}
      </div>

      {/* Center: doc name and menus */}
      <div className="flex flex-col justify-center flex-1 min-w-0">
        {middleTopItems.length > 0 && (
          <div className="flex items-center gap-2">{middleTopItems}</div>
        )}
        {menuBarItems.length > 0 && (
          <div className="flex items-center">{menuBarItems}</div>
        )}
      </div>

      {/* Right: actions */}
      {rightItem && (
        <div className="flex items-center flex-shrink-0 ml-4">{rightItem}</div>
      )}
    </div>
  );
}


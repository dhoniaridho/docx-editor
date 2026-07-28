/**
 * Page Setup Dialog
 *
 * Modal for editing page layout properties:
 * - Page size (Letter, A4, Legal, etc.)
 * - Orientation (portrait/landscape)
 * - Margins (top, bottom, left, right) in inches
 */

import React, { useState, useCallback, useEffect } from 'react';
import type { CSSProperties } from 'react';
import type { SectionProperties } from '@/app/components/docx-editor/core/types/document';
import { TWIPS_PER_INCH } from '@/app/components/docx-editor/core/utils/units';
import { useTranslation } from '../../i18n';

/** Common page sizes in twips (width x height in portrait orientation) */
const PAGE_SIZES = [
  { labelKey: 'dialogs.pageSetup.pageSizes.letter' as const, width: 12240, height: 15840 },
  { labelKey: 'dialogs.pageSetup.pageSizes.a4' as const, width: 11906, height: 16838 },
  { labelKey: 'dialogs.pageSetup.pageSizes.legal' as const, width: 12240, height: 20160 },
  { labelKey: 'dialogs.pageSetup.pageSizes.a3' as const, width: 16838, height: 23811 },
  { labelKey: 'dialogs.pageSetup.pageSizes.a5' as const, width: 8391, height: 11906 },
  { labelKey: 'dialogs.pageSetup.pageSizes.b5' as const, width: 9979, height: 14175 },
  { labelKey: 'dialogs.pageSetup.pageSizes.executive' as const, width: 10440, height: 15120 },
] as const;

// ============================================================================
// TYPES
// ============================================================================

export interface PageSetupDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (props: Partial<SectionProperties>) => void;
  currentProps?: SectionProperties;
}

// ============================================================================
// HELPERS
// ============================================================================

function twipsToInches(twips: number): number {
  return Math.round((twips / TWIPS_PER_INCH) * 100) / 100;
}

function inchesToTwips(inches: number): number {
  return Math.round(inches * TWIPS_PER_INCH);
}

/** Find matching page size preset, ignoring orientation */
function findPageSizeIndex(w: number, h: number): number {
  // Normalize to portrait (smaller dimension = width)
  const pw = Math.min(w, h);
  const ph = Math.max(w, h);
  return PAGE_SIZES.findIndex((s) => Math.abs(s.width - pw) < 20 && Math.abs(s.height - ph) < 20);
}

// ============================================================================
// STYLES
// ============================================================================

const sectionLabelStyle: CSSProperties = {
  fontSize: 12,
  fontWeight: 600,
  color: 'var(--doc-text-muted)',
  textTransform: 'uppercase',
  letterSpacing: '0.5px',
};

import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Select,
  SelectItem,
  Input,
} from "@heroui/react";

// ============================================================================
// COMPONENT
// ============================================================================

// Default Word values (Letter, 1" margins)
const DEFAULT_WIDTH = 12240;
const DEFAULT_HEIGHT = 15840;
const DEFAULT_MARGIN = 1440;

export function PageSetupDialog({
  isOpen,
  onClose,
  onApply,
  currentProps,
}: PageSetupDialogProps): React.ReactElement | null {
  const { t } = useTranslation();
  const [pageWidth, setPageWidth] = useState(DEFAULT_WIDTH);
  const [pageHeight, setPageHeight] = useState(DEFAULT_HEIGHT);
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('portrait');
  const [marginTop, setMarginTop] = useState(DEFAULT_MARGIN);
  const [marginBottom, setMarginBottom] = useState(DEFAULT_MARGIN);
  const [marginLeft, setMarginLeft] = useState(DEFAULT_MARGIN);
  const [marginRight, setMarginRight] = useState(DEFAULT_MARGIN);

  useEffect(() => {
    if (!isOpen) return;
    const w = currentProps?.pageWidth || DEFAULT_WIDTH;
    const h = currentProps?.pageHeight || DEFAULT_HEIGHT;
    const orient = currentProps?.orientation || (w > h ? 'landscape' : 'portrait');
    setPageWidth(w);
    setPageHeight(h);
    setOrientation(orient);
    setMarginTop(currentProps?.marginTop ?? DEFAULT_MARGIN);
    setMarginBottom(currentProps?.marginBottom ?? DEFAULT_MARGIN);
    setMarginLeft(currentProps?.marginLeft ?? DEFAULT_MARGIN);
    setMarginRight(currentProps?.marginRight ?? DEFAULT_MARGIN);
  }, [isOpen, currentProps]);

  const handlePageSizeChange = useCallback(
    (key: string) => {
      const index = Number(key);
      if (index < 0) return;
      const size = PAGE_SIZES[index];
      if (orientation === 'landscape') {
        setPageWidth(size.height);
        setPageHeight(size.width);
      } else {
        setPageWidth(size.width);
        setPageHeight(size.height);
      }
    },
    [orientation]
  );

  const handleOrientationChange = useCallback(
    (newOrientation: 'portrait' | 'landscape') => {
      if (newOrientation === orientation) return;
      setOrientation(newOrientation);
      // Swap width and height
      setPageWidth(pageHeight);
      setPageHeight(pageWidth);
    },
    [orientation, pageWidth, pageHeight]
  );

  const handleApply = useCallback(() => {
    onApply({
      pageWidth,
      pageHeight,
      orientation,
      marginTop,
      marginBottom,
      marginLeft,
      marginRight,
    });
    onClose();
  }, [
    pageWidth,
    pageHeight,
    orientation,
    marginTop,
    marginBottom,
    marginLeft,
    marginRight,
    onApply,
    onClose,
  ]);

  const sizeIndex = findPageSizeIndex(pageWidth, pageHeight);

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="md" scrollBehavior="inside">
      <ModalContent>
        <ModalHeader className="flex flex-col gap-1">{t('dialogs.pageSetup.title')}</ModalHeader>
        <ModalBody>
          <div className="flex flex-col gap-6">
            {/* Page size section */}
            <div className="flex flex-col gap-3">
              <div style={sectionLabelStyle}>{t('dialogs.pageSetup.pageSize')}</div>
              <Select
                label={t('dialogs.pageSetup.sizeLabel')}
                selectedKeys={[sizeIndex.toString()]}
                onChange={(e) => handlePageSizeChange(e.target.value)}
                variant="bordered"
              >
                {[
                  ...PAGE_SIZES.map((size, i) => (
                    <SelectItem key={i.toString()} textValue={t(size.labelKey)}>
                      {t(size.labelKey)}
                    </SelectItem>
                  )),
                  ...(sizeIndex < 0 ? [
                    <SelectItem key="-1" textValue={t('dialogs.pageSetup.custom')}>
                      {t('dialogs.pageSetup.custom')}
                    </SelectItem>
                  ] : [])
                ]}
              </Select>

              <Select
                label={t('dialogs.pageSetup.orientation')}
                selectedKeys={[orientation]}
                onChange={(e) => handleOrientationChange(e.target.value as 'portrait' | 'landscape')}
                variant="bordered"
              >
                <SelectItem key="portrait" textValue={t('dialogs.pageSetup.portrait')}>
                  {t('dialogs.pageSetup.portrait')}
                </SelectItem>
                <SelectItem key="landscape" textValue={t('dialogs.pageSetup.landscape')}>
                  {t('dialogs.pageSetup.landscape')}
                </SelectItem>
              </Select>
            </div>

            {/* Margins section */}
            <div className="flex flex-col gap-3">
              <div style={sectionLabelStyle}>{t('dialogs.pageSetup.margins')}</div>
              <div className="grid grid-cols-2 gap-4">
                <Input
                  type="number"
                  label={t('dialogs.pageSetup.top')}
                  endContent={<span className="text-default-400 text-small">in</span>}
                  value={twipsToInches(marginTop).toString()}
                  onChange={(e) => setMarginTop(inchesToTwips(Number(e.target.value) || 0))}
                  variant="bordered"
                />
                <Input
                  type="number"
                  label={t('dialogs.pageSetup.bottom')}
                  endContent={<span className="text-default-400 text-small">in</span>}
                  value={twipsToInches(marginBottom).toString()}
                  onChange={(e) => setMarginBottom(inchesToTwips(Number(e.target.value) || 0))}
                  variant="bordered"
                />
                <Input
                  type="number"
                  label={t('dialogs.pageSetup.left')}
                  endContent={<span className="text-default-400 text-small">in</span>}
                  value={twipsToInches(marginLeft).toString()}
                  onChange={(e) => setMarginLeft(inchesToTwips(Number(e.target.value) || 0))}
                  variant="bordered"
                />
                <Input
                  type="number"
                  label={t('dialogs.pageSetup.right')}
                  endContent={<span className="text-default-400 text-small">in</span>}
                  value={twipsToInches(marginRight).toString()}
                  onChange={(e) => setMarginRight(inchesToTwips(Number(e.target.value) || 0))}
                  variant="bordered"
                />
              </div>
            </div>
          </div>
        </ModalBody>
        <ModalFooter>
          <Button variant="flat" onPress={onClose}>
            {t('common.cancel')}
          </Button>
          <Button color="primary" onPress={handleApply}>
            {t('common.apply')}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

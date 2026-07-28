import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import type { Translations, TranslationKey } from "./types";

export interface LocaleProviderProps {
  i18n?: Translations;
  children: ReactNode;
}

/**
 * Legacy provider kept for compatibility, but now does nothing as we use next-intl.
 */
export function LocaleProvider({ children }: LocaleProviderProps) {
  return <>{children}</>;
}

export function useTranslation() {
  const tRoot = useTranslations();
  
  const t = (
    key: TranslationKey,
    vars?: Record<string, string | number>,
  ): string => {
    try {
      // Ensure the key has the 'editor.' prefix for root resolution
      const fullKey = key.startsWith('editor.') ? key : `editor.${key}`;
      return tRoot(fullKey as any, vars as any);
    } catch (e) {
      // Fallback to key if translation is missing
      return key;
    }
  };

  return { t };
}

import { Platform } from 'react-native';

import type { NoteletSlimManifest, NoteletSlimSection } from './types';

export type ResolveNotesParams = {
  manifest: NoteletSlimManifest;
  version: string;
  locale?: string | null;
  platform?: 'ios' | 'android';
};

function normalizeLocale(locale: string | null | undefined): string {
  if (!locale) return 'en';
  const code = locale.split(/[-_]/)[0]?.toLowerCase();
  return code || 'en';
}

function pickLocaleMap(
  platformNotes: Record<string, NoteletSlimSection[]> | undefined,
  locale: string,
): NoteletSlimSection[] | null {
  if (!platformNotes) return null;

  if (platformNotes[locale]?.length) {
    return platformNotes[locale];
  }

  const language = normalizeLocale(locale);
  if (language !== locale && platformNotes[language]?.length) {
    return platformNotes[language];
  }

  if (platformNotes.en?.length) {
    return platformNotes.en;
  }

  const firstKey = Object.keys(platformNotes).find((key) => platformNotes[key]?.length);
  return firstKey ? platformNotes[firstKey] : null;
}

/** Resolve release notes for version, platform, and locale with fallbacks. */
export function resolveNotes({
  manifest,
  version,
  locale,
  platform = Platform.OS === 'ios' ? 'ios' : 'android',
}: ResolveNotesParams): NoteletSlimSection[] {
  const versionEntry = manifest[version];
  if (!versionEntry) return [];

  const normalizedLocale = normalizeLocale(locale);
  const primary = pickLocaleMap(versionEntry[platform], normalizedLocale);
  if (primary?.length) return primary;

  const alternatePlatform = platform === 'ios' ? 'android' : 'ios';
  const fallback = pickLocaleMap(versionEntry[alternatePlatform], normalizedLocale);
  return fallback ?? [];
}

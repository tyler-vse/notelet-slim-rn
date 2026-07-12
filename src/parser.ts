import type { NoteletSlimSection } from './types';

export const SECTION_SYMBOLS: Record<string, string> = {
  NEW: 'sparkles',
  CHANGES: 'arrow.triangle.2.circlepath',
};

/** Parse App Store / Play "What's New" text into structured sections. */
export function parseStoreReleaseNotes(text: string): NoteletSlimSection[] {
  if (!text.trim()) {
    return [];
  }

  const sections: NoteletSlimSection[] = [];
  let currentSection: NoteletSlimSection | null = null;

  for (const line of text.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    const headerMatch = trimmed.match(/^(NEW|CHANGES)$/i);
    if (headerMatch) {
      currentSection = {
        title: headerMatch[1].toUpperCase(),
        rows: [],
      };
      sections.push(currentSection);
      continue;
    }

    const bulletMatch = trimmed.match(/^[-•]\s+(.+)$/u);
    if (!bulletMatch || !currentSection) {
      continue;
    }

    const content = bulletMatch[1];
    const splitIdx = content.indexOf(' - ');
    let title: string;
    let description: string | undefined;

    if (splitIdx >= 0) {
      title = content.slice(0, splitIdx).trim();
      description = content.slice(splitIdx + 3).trim() || undefined;
    } else {
      title = content;
      description = undefined;
    }

    currentSection.rows.push({
      symbolSystemName: SECTION_SYMBOLS[currentSection.title] ?? 'circle.fill',
      title,
      ...(description ? { description } : {}),
    });
  }

  return sections.filter((section) => section.rows.length > 0);
}

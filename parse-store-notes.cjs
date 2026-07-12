/**
 * Parse App Store / Play "What's New" text (NEW / CHANGES sections) into structured rows.
 * Shared by the build-time manifest generator (Node) and mirrored in src/parser.ts.
 */

const SECTION_SYMBOLS = {
  NEW: 'sparkles',
  CHANGES: 'arrow.triangle.2.circlepath',
};

/**
 * @param {string} text
 * @returns {{ title: string; rows: { symbolSystemName: string; title: string; description?: string }[] }[]}
 */
function parseStoreReleaseNotes(text) {
  if (!text || !text.trim()) {
    return [];
  }

  /** @type {{ title: string; rows: { symbolSystemName: string; title: string; description?: string }[] }[]} */
  const sections = [];
  /** @type {{ title: string; rows: { symbolSystemName: string; title: string; description?: string }[] } | null} */
  let currentSection = null;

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
    let title;
    let description;

    if (splitIdx >= 0) {
      title = content.slice(0, splitIdx).trim();
      description = content.slice(splitIdx + 3).trim();
    } else {
      title = content;
      description = '';
    }

    currentSection.rows.push({
      symbolSystemName: SECTION_SYMBOLS[currentSection.title] ?? 'circle.fill',
      title,
      ...(description ? { description } : {}),
    });
  }

  return sections.filter((section) => section.rows.length > 0);
}

module.exports = {
  SECTION_SYMBOLS,
  parseStoreReleaseNotes,
};

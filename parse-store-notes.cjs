/**
 * Parse App Store / Play "What's New" text (NEW / CHANGES sections) into structured rows.
 * Shared by the build-time manifest generator (Node) and mirrored in src/parser.ts / src/row-symbols.ts.
 */

const SECTION_SYMBOLS = {
  NEW: 'sparkles',
  CHANGES: 'arrow.triangle.2.circlepath',
};

/**
 * Ordered keyword → SF Symbol rules (first match wins).
 * Keep in sync with src/row-symbols.ts.
 */
const ROW_SYMBOL_RULES = [
  { match: ['vcard', 'v card', 'contact', 'contacts'], symbol: 'person.crop.circle' },
  { match: ['sign in', 'sign-in', 'signin', 'sign in with'], symbol: 'person.badge.key' },
  { match: ['person icon', 'profile', 'my info'], symbol: 'person' },
  { match: ['subscription', 'purchase', 'paywall', 'in-app purchase', 'iap'], symbol: 'creditcard' },
  { match: ['earnings', 'dayrate', 'reimbursement'], symbol: 'dollarsign.circle' },
  { match: ['pdf'], symbol: 'doc.richtext' },
  { match: ['share', 'export', 'imessage'], symbol: 'square.and.arrow.up' },
  { match: ['import'], symbol: 'square.and.arrow.down' },
  { match: ['barcode', 'qr'], symbol: 'barcode.viewfinder' },
  { match: ['nfc'], symbol: 'wave.3.right' },
  { match: ['scan', 'scanner'], symbol: 'barcode.viewfinder' },
  { match: ['camera', 'photo', 'photos'], symbol: 'camera' },
  { match: ['receipt'], symbol: 'doc.text' },
  { match: ['calendar', 'schedule', 'shoot'], symbol: 'calendar' },
  { match: ['timecard', 'timesheet', 'punch', 'meal', 'lunch', 'meal-break'], symbol: 'clock' },
  { match: ['widget', 'live activit'], symbol: 'rectangle.on.rectangle' },
  { match: ['notification', 'push notification', 'push '], symbol: 'bell.badge' },
  { match: ['icloud', 'backup'], symbol: 'icloud.and.arrow.up' },
  { match: ['offline', 'sync'], symbol: 'arrow.triangle.2.circlepath' },
  { match: ['mileage', 'location', 'gps'], symbol: 'location' },
  { match: ['keyboard', 'paste'], symbol: 'keyboard' },
  { match: ['setting', 'preference'], symbol: 'gearshape' },
  { match: ['tab bar', 'layout', 'spacing', 'polish', 'glass look'], symbol: 'paintbrush' },
  { match: ['review prompt', 'soft review', 'rating'], symbol: 'star' },
  { match: ['crash', 'stability'], symbol: 'wrench.and.screwdriver' },
  { match: ['bug', 'bug fix', 'bug fixes', 'fixed'], symbol: 'ladybug' },
];

/**
 * @param {string} haystack
 * @param {RegExp | string[]} match
 */
function haystackMatches(haystack, match) {
  if (match instanceof RegExp) {
    return match.test(haystack);
  }
  return match.some((keyword) => haystack.includes(keyword.toLowerCase()));
}

/**
 * @param {string} title
 * @param {string} [description]
 * @param {string} [sectionTitle]
 * @returns {string}
 */
function inferRowSymbol(title, description, sectionTitle) {
  const haystack = `${title} ${description || ''}`.toLowerCase();

  for (const rule of ROW_SYMBOL_RULES) {
    if (haystackMatches(haystack, rule.match)) {
      return rule.symbol;
    }
  }

  const section = sectionTitle ? sectionTitle.toUpperCase() : '';
  if (section && SECTION_SYMBOLS[section]) {
    return SECTION_SYMBOLS[section];
  }
  return 'circle.fill';
}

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
      symbolSystemName: inferRowSymbol(title, description, currentSection.title),
      title,
      ...(description ? { description } : {}),
    });
  }

  return sections.filter((section) => section.rows.length > 0);
}

module.exports = {
  SECTION_SYMBOLS,
  ROW_SYMBOL_RULES,
  inferRowSymbol,
  parseStoreReleaseNotes,
};

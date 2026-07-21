/** Section header → default SF Symbol (used when no keyword matches a row). */
export const SECTION_SYMBOLS: Record<string, string> = {
  NEW: 'sparkles',
  CHANGES: 'arrow.triangle.2.circlepath',
};

export type RowSymbolRule = {
  /** Case-insensitive substring or regex matched against title + description. */
  match: RegExp | string[];
  symbol: string;
};

/**
 * Ordered keyword → SF Symbol rules (first match wins).
 * Themes drawn from RecDeck / TV Timecard / SetSync release notes.
 */
export const ROW_SYMBOL_RULES: RowSymbolRule[] = [
  // Contacts / identity
  { match: ['vcard', 'v card', 'contact', 'contacts'], symbol: 'person.crop.circle' },
  { match: ['sign in', 'sign-in', 'signin', 'sign in with'], symbol: 'person.badge.key' },
  { match: ['person icon', 'profile', 'my info'], symbol: 'person' },

  // Commerce
  { match: ['subscription', 'purchase', 'paywall', 'in-app purchase', 'iap'], symbol: 'creditcard' },
  { match: ['earnings', 'dayrate', 'reimbursement'], symbol: 'dollarsign.circle' },

  // Share / documents
  { match: ['pdf'], symbol: 'doc.richtext' },
  { match: ['share', 'export', 'imessage'], symbol: 'square.and.arrow.up' },
  { match: ['import'], symbol: 'square.and.arrow.down' },

  // Hardware / field ops
  { match: ['barcode', 'qr'], symbol: 'barcode.viewfinder' },
  { match: ['nfc'], symbol: 'wave.3.right' },
  { match: ['scan', 'scanner'], symbol: 'barcode.viewfinder' },
  { match: ['camera', 'photo', 'photos'], symbol: 'camera' },
  { match: ['receipt'], symbol: 'doc.text' },

  // Time / schedule
  { match: ['calendar', 'schedule', 'shoot'], symbol: 'calendar' },
  { match: ['timecard', 'timesheet', 'punch', 'meal', 'lunch', 'break-break'], symbol: 'clock' },
  { match: ['widget', 'live activit'], symbol: 'rectangle.on.rectangle' },
  { match: ['notification', 'push notification', 'push '], symbol: 'bell.badge' },

  // Sync / backup
  { match: ['icloud', 'backup'], symbol: 'icloud.and.arrow.up' },
  { match: ['offline', 'sync'], symbol: 'arrow.triangle.2.circlepath' },

  // Location
  { match: ['mileage', 'location', 'gps'], symbol: 'location' },

  // UI / settings
  { match: ['keyboard', 'paste'], symbol: 'keyboard' },
  { match: ['setting', 'preference'], symbol: 'gearshape' },
  { match: ['tab bar', 'layout', 'spacing', 'polish', 'glass look'], symbol: 'paintbrush' },
  { match: ['review prompt', 'soft review', 'rating'], symbol: 'star' },

  // Stability — keep near the end so specific themes win first
  { match: ['crash', 'stability'], symbol: 'wrench.and.screwdriver' },
  { match: ['bug', 'bug fix', 'bug fixes', 'fixed'], symbol: 'ladybug' },
];

function haystackMatches(haystack: string, match: RegExp | string[]): boolean {
  if (match instanceof RegExp) {
    return match.test(haystack);
  }
  return match.some((keyword) => haystack.includes(keyword.toLowerCase()));
}

/**
 * Pick an SF Symbol for a release-note row from title/description keywords.
 * Falls back to the section default (NEW → sparkles, CHANGES → recycle).
 */
export function inferRowSymbol(
  title: string,
  description?: string,
  sectionTitle?: string
): string {
  const haystack = `${title} ${description ?? ''}`.toLowerCase();

  for (const rule of ROW_SYMBOL_RULES) {
    if (haystackMatches(haystack, rule.match)) {
      return rule.symbol;
    }
  }

  const section = sectionTitle?.toUpperCase();
  if (section && SECTION_SYMBOLS[section]) {
    return SECTION_SYMBOLS[section];
  }
  return 'circle.fill';
}

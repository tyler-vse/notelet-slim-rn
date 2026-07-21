import { parseStoreReleaseNotes } from './parser';
import { inferRowSymbol } from './row-symbols';

describe('parseStoreReleaseNotes', () => {
  it('parses NEW and CHANGES sections with bullet split', () => {
    const text = `NEW
• First feature - extra detail
• Second feature

CHANGES
- Improved something generic
• Unrelated polish item`;

    const sections = parseStoreReleaseNotes(text);

    expect(sections).toHaveLength(2);
    expect(sections[0].title).toBe('NEW');
    expect(sections[0].rows[0]).toEqual({
      symbolSystemName: 'sparkles',
      title: 'First feature',
      description: 'extra detail',
    });
    expect(sections[0].rows[1].title).toBe('Second feature');
    expect(sections[0].rows[1].symbolSystemName).toBe('sparkles');
    expect(sections[1].title).toBe('CHANGES');
    expect(sections[1].rows[0].symbolSystemName).toBe('arrow.triangle.2.circlepath');
  });

  it('assigns content-aware symbols for keyword-rich bullets', () => {
    const text = `NEW
• Share contacts as vCards — one at a time or as a single contact card file.

CHANGES
• Restores in-app purchases so subscriptions load reliably after updates.
• Minor bug fixes`;

    const sections = parseStoreReleaseNotes(text);

    expect(sections[0].rows[0].symbolSystemName).toBe('person.crop.circle');
    expect(sections[1].rows[0].symbolSystemName).toBe('creditcard');
    expect(sections[1].rows[1].symbolSystemName).toBe('ladybug');
  });

  it('returns empty array for blank input', () => {
    expect(parseStoreReleaseNotes('')).toEqual([]);
    expect(parseStoreReleaseNotes('   \n  ')).toEqual([]);
  });
});

describe('inferRowSymbol', () => {
  it('falls back to section defaults when nothing matches', () => {
    expect(inferRowSymbol('Brand new capability', undefined, 'NEW')).toBe('sparkles');
    expect(inferRowSymbol('Tweaked wording', undefined, 'CHANGES')).toBe(
      'arrow.triangle.2.circlepath'
    );
    expect(inferRowSymbol('Something', undefined, undefined)).toBe('circle.fill');
  });

  it('matches the first applicable rule', () => {
    expect(inferRowSymbol('Scan barcodes or tap NFC tags')).toBe('barcode.viewfinder');
    expect(inferRowSymbol('Tap NFC tags to check gear')).toBe('wave.3.right');
    expect(inferRowSymbol('Sign in with Google or Apple')).toBe('person.badge.key');
    expect(inferRowSymbol('Launch stability — fixes crashes')).toBe('wrench.and.screwdriver');
  });

  it('searches title and description', () => {
    expect(inferRowSymbol('Reliability', 'export a PDF summary', 'CHANGES')).toBe('doc.richtext');
  });
});

import { parseStoreReleaseNotes } from './parser';

describe('parseStoreReleaseNotes', () => {
  it('parses NEW and CHANGES sections with bullet split', () => {
    const text = `NEW
• First feature - extra detail
• Second feature

CHANGES
- Improved sync
• Minor bug fixes`;

    const sections = parseStoreReleaseNotes(text);

    expect(sections).toHaveLength(2);
    expect(sections[0].title).toBe('NEW');
    expect(sections[0].rows[0]).toEqual({
      symbolSystemName: 'sparkles',
      title: 'First feature',
      description: 'extra detail',
    });
    expect(sections[0].rows[1].title).toBe('Second feature');
    expect(sections[1].title).toBe('CHANGES');
    expect(sections[1].rows[0].symbolSystemName).toBe('arrow.triangle.2.circlepath');
  });

  it('returns empty array for blank input', () => {
    expect(parseStoreReleaseNotes('')).toEqual([]);
    expect(parseStoreReleaseNotes('   \n  ')).toEqual([]);
  });
});

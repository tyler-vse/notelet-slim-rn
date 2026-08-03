import { displayTitleForSection } from './page-titles';

describe('displayTitleForSection', () => {
  it('maps NEW and CHANGES to page titles', () => {
    expect(displayTitleForSection('NEW')).toBe("What's New");
    expect(displayTitleForSection('CHANGES')).toBe('Improvements');
  });

  it('is case-insensitive for known headers', () => {
    expect(displayTitleForSection('new')).toBe("What's New");
    expect(displayTitleForSection('Changes')).toBe('Improvements');
  });

  it('passes through custom section titles', () => {
    expect(displayTitleForSection('Highlights')).toBe('Highlights');
  });
});

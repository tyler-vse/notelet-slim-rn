/** Map store section headers to page titles used in the sheet pager. */
const SECTION_PAGE_TITLES: Record<string, string> = {
  NEW: "What's New",
  CHANGES: 'Improvements',
};

export function displayTitleForSection(sectionTitle: string): string {
  return SECTION_PAGE_TITLES[sectionTitle.toUpperCase()] ?? sectionTitle;
}

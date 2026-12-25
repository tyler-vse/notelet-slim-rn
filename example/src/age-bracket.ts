export type AgeBracket = 'under13' | '13to15' | '16to17' | '18plus';

export const AGE_BRACKET_STORAGE_KEY = '@notelet-slim-rn-demo/age-bracket';

const BRACKETS: readonly AgeBracket[] = ['under13', '13to15', '16to17', '18plus'];

export function isAgeBracket(value: string | null | undefined): value is AgeBracket {
  return value != null && (BRACKETS as readonly string[]).includes(value);
}

/** Map store/OS age bounds onto the four California brackets. */
export function bracketFromBounds(
  ageLower: number | null | undefined,
  ageUpper: number | null | undefined,
): AgeBracket | null {
  if (ageLower == null && ageUpper == null) {
    return null;
  }

  if (ageUpper != null && ageUpper < 13) {
    return 'under13';
  }

  const lower = ageLower ?? 0;
  if (lower >= 18) return '18plus';
  if (lower >= 16) return '16to17';
  if (lower >= 13) return '13to15';
  return 'under13';
}

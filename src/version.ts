import * as Application from 'expo-application';

export function getCurrentAppVersion(): string {
  return Application.nativeApplicationVersion ?? '0.0.0';
}

/** Compare dotted semver strings: negative when a < b. */
export function compareVersions(a: string, b: string): number {
  const partsA = a.split('.').map((part) => parseInt(part, 10) || 0);
  const partsB = b.split('.').map((part) => parseInt(part, 10) || 0);
  const length = Math.max(partsA.length, partsB.length);

  for (let i = 0; i < length; i++) {
    const diff = (partsA[i] ?? 0) - (partsB[i] ?? 0);
    if (diff !== 0) return diff;
  }

  return 0;
}

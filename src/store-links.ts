export type StoreLinkOptions = {
  iosAppStoreId?: string;
  androidPackageName?: string;
};

/** Build a public store listing URL for a platform. */
export function storeListingUrlForPlatform(
  platform: string,
  options: StoreLinkOptions
): string | null {
  if (platform === 'ios' && options.iosAppStoreId) {
    return `https://apps.apple.com/app/id${options.iosAppStoreId}?action=write-review`;
  }
  if (platform === 'android' && options.androidPackageName) {
    return `https://play.google.com/store/apps/details?id=${options.androidPackageName}`;
  }
  return null;
}

export function storeDisplayName(platform: string): string {
  return platform === 'ios' ? 'App Store' : 'Google Play';
}

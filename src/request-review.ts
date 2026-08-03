import { Linking, Platform } from 'react-native';

import { storeListingUrlForPlatform, type StoreLinkOptions } from './store-links';

export type RequestReviewOptions = StoreLinkOptions;

export { storeDisplayName, storeListingUrlForPlatform } from './store-links';

type StoreReviewModule = {
  isAvailableAsync?: () => Promise<boolean>;
  hasAction?: () => Promise<boolean>;
  requestReview?: () => Promise<void>;
};

function loadStoreReview(): StoreReviewModule | null {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require('expo-store-review') as StoreReviewModule;
  } catch {
    return null;
  }
}

/** Build a public store listing URL for the current platform. */
export function storeListingUrl(options: RequestReviewOptions): string | null {
  return storeListingUrlForPlatform(Platform.OS, options);
}

/**
 * Soft review nudge: prefer the native in-app review API, then fall back to the
 * public store listing when IDs are configured. Never throws.
 */
export async function requestAppReview(options: RequestReviewOptions = {}): Promise<void> {
  const storeReview = loadStoreReview();

  if (storeReview?.requestReview) {
    try {
      const available =
        (await storeReview.isAvailableAsync?.()) ?? (await storeReview.hasAction?.()) ?? true;
      if (available) {
        await storeReview.requestReview();
        return;
      }
    } catch {
      // Fall through to store URL.
    }
  }

  const url = storeListingUrl(options);
  if (!url) return;

  try {
    const canOpen = await Linking.canOpenURL(url);
    if (canOpen) {
      await Linking.openURL(url);
    }
  } catch {
    // Ignore — dismiss still proceeds.
  }
}

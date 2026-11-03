import { Linking, Platform } from 'react-native';

import { resolveReviewAction, type StoreReviewModule } from './review-flow';
import { storeListingUrlForPlatform, type StoreLinkOptions } from './store-links';

export type RequestReviewOptions = StoreLinkOptions;

export { storeDisplayName, storeListingUrlForPlatform } from './store-links';
export { resolveReviewAction } from './review-flow';
export type { ReviewAction, StoreReviewModule } from './review-flow';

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
 * Soft review nudge: native in-app review when the system will show it,
 * otherwise the write-review listing. Never throws.
 */
export async function requestAppReview(options: RequestReviewOptions = {}): Promise<void> {
  const action = await resolveReviewAction(loadStoreReview(), Platform.OS);
  if (action === 'native') return;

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

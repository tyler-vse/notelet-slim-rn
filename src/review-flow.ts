export type StoreReviewModule = {
  isAvailableAsync?: () => Promise<boolean>;
  requestReview?: () => Promise<void | boolean>;
};

export type ReviewAction = 'native' | 'store';

/**
 * Prefer the in-app star prompt. Open the write-review page only when that
 * API cannot run.
 *
 * `expo-store-review`'s `requestReview()` is `Promise<void>` even when the
 * system sheet appears, so a void resolve stays in-app. `isAvailableAsync`
 * is false on TestFlight. An explicit `false` or a throw falls through to
 * the store listing. The platform argument is kept for callers; both
 * platforms share this rule.
 */
export async function resolveReviewAction(
  storeReview: StoreReviewModule | null,
  _platform = 'ios'
): Promise<ReviewAction> {
  if (!storeReview?.isAvailableAsync || !storeReview.requestReview) return 'store';

  try {
    const available = await storeReview.isAvailableAsync();
    if (available !== true) return 'store';
    const presented = await storeReview.requestReview();
    if (presented === false) return 'store';
    return 'native';
  } catch {
    return 'store';
  }
}

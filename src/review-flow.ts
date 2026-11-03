export type StoreReviewModule = {
  isAvailableAsync?: () => Promise<boolean>;
  requestReview?: () => Promise<void | boolean>;
};

export type ReviewAction = 'native' | 'store';

/**
 * Prefer the in-app star prompt. Open the write-review page when that prompt
 * does not appear.
 *
 * `isAvailableAsync` is false on TestFlight. `requestReview` also resolves
 * when iOS shows nothing (quota, or a TestFlight build the receipt check
 * missed). A void resolve on iOS is that case, so the write-review URL still
 * opens. Android's Play flow resolves after the sheet, and only an explicit
 * `false` or a throw falls through there. `true` means the module confirmed
 * the sheet.
 */
export async function resolveReviewAction(
  storeReview: StoreReviewModule | null,
  platform = 'ios'
): Promise<ReviewAction> {
  if (!storeReview?.isAvailableAsync || !storeReview.requestReview) return 'store';

  try {
    const available = await storeReview.isAvailableAsync();
    if (available !== true) return 'store';
    const presented = await storeReview.requestReview();
    if (presented === true) return 'native';
    if (presented === false || platform === 'ios') return 'store';
    return 'native';
  } catch {
    return 'store';
  }
}

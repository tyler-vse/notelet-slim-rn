import { storeDisplayName, storeListingUrlForPlatform } from './store-links';

describe('storeListingUrlForPlatform', () => {
  it('builds an App Store write-review URL', () => {
    expect(storeListingUrlForPlatform('ios', { iosAppStoreId: '1234567890' })).toBe(
      'https://apps.apple.com/app/id1234567890?action=write-review'
    );
  });

  it('builds a Play Store listing URL', () => {
    expect(
      storeListingUrlForPlatform('android', { androidPackageName: 'com.example.app' })
    ).toBe('https://play.google.com/store/apps/details?id=com.example.app');
  });

  it('returns null when the platform id is missing', () => {
    expect(storeListingUrlForPlatform('ios', {})).toBeNull();
    expect(storeListingUrlForPlatform('android', { iosAppStoreId: '1' })).toBeNull();
  });
});

describe('storeDisplayName', () => {
  it('returns App Store for iOS and Google Play otherwise', () => {
    expect(storeDisplayName('ios')).toBe('App Store');
    expect(storeDisplayName('android')).toBe('Google Play');
    expect(storeDisplayName('web')).toBe('Google Play');
  });
});

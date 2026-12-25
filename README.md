# Notelet Slim RN

Cross-platform Expo / React Native release notes sheet inspired by [Notelet](https://github.com/mykolaharmash/notelet). Reuse your App Store and Google Play **What's New** copy in-app — one source of truth for store listings and upgrade prompts.

Built by [SetSync Central](https://setsynccentral.com); dogfooded in SetSync Central, RecDeck, and TV Timecard.

## Install from GitHub

```bash
npm install github:tyler-vse/notelet-slim-rn#v0.2.4
```

Peer dependencies: `expo-application`, `expo-localization`, `expo-symbols` (optional on Android), `expo-store-review` (optional; powers the review nudge), `@react-native-async-storage/async-storage`, `react`, `react-native`.

## Presentation

The sheet is a **transparent overlay** with a content-height bottom card (not an iOS `pageSheet`). Theme `background` is the dimmed scrim; `surface` is the card. Use `onAccent` for CTA label color when `accent` is a light button fill (e.g. white).

Release notes are shown as **horizontal pages**, matching the Swift Notelet flow:

1. Each store section becomes a page — `NEW` → **What's New**, `CHANGES` → **Improvements**
2. Capsule page dots + **Next** until the last page
3. The last page is always a soft **review nudge** (five stars + App Store / Google Play)

The five stars and **Rate the app** start the same flow. When `expo-store-review` is available, both call `requestReview()` and stay in the app. That call returns void even when the system rating sheet appears, and Apple may still decline to show it. The write-review page opens only when the API is missing, unavailable (TestFlight), or throws. Pass `iosAppStoreId` / `androidPackageName` for that fallback. **Not now** (or the scrim) dismisses without prompting. The sheet keeps one height across pages (tallest page + reserved **Not now** row) so paging does not jump.

## Usage

1. Maintain store copy under `release-notes/app-store/<version>-ios.txt` and `<version>-android.txt` (NEW / CHANGES sections).
2. Run a build-time generator to produce a bundled manifest (see SetSync Central's `scripts/generate-in-app-notes.js`).
3. Mount the sheet at your app root:

```tsx
import { NoteletSlimSheet, useNoteletSlim } from 'notelet-slim-rn';
import { releaseNotesManifest } from './release-notes/generated/manifest';

const noteletConfig = {
  upgradeOnly: true,
  presentationDelayMs: 1200, // after splash / startup gates
  storageKeyPrefix: '@notelet-slim-rn/my-app',
  iosAppStoreId: '1234567890',
  androidPackageName: 'com.example.app',
};

function AppNoteletHost({ children }: { children: React.ReactNode }) {
  const { visible, sections, appVersion, dismiss } = useNoteletSlim({
    manifest: releaseNotesManifest,
    version: 'current',
    configuration: noteletConfig,
  });

  return (
    <>
      {children}
      <NoteletSlimSheet
        visible={visible}
        sections={sections}
        appVersion={appVersion}
        configuration={noteletConfig}
        theme={{
          background: '#000000', // scrim
          surface: '#1a2027',
          text: '#f2f5f8',
          textMuted: '#8b98a5',
          accent: '#4f8ef7',
          onAccent: '#ffffff',
        }}
        onDismiss={dismiss}
      />
    </>
  );
}
```

Pass the same `configuration` to the hook (auto-present / storage) and the sheet (review labels + store IDs).

Row icons are SF Symbols. The parser picks a symbol from each bullet’s title/description via a curated keyword map (contacts, PDF, sync, bug fixes, and so on), falling back to `sparkles` for NEW and `arrow.triangle.2.circlepath` for CHANGES. You can still set `symbolSystemName` on a manifest row to override.

### Review page copy

Defaults (overridable via `configuration`):

| Key | Default |
| --- | --- |
| `reviewPageTitle` | Thanks for updating |
| `reviewPageDescription` | We keep shipping fixes and improvements. If the app's been useful, a short `{store}` review helps a lot. |
| `reviewButtonLabel` | Rate the app |
| `nextButtonLabel` | Next |
| `doneButtonLabel` | Not now |

`{store}` becomes `App Store` or `Google Play` by platform.

## Playground demo

The Google Play demo (`com.setsynccentral.noteletslimrn`) lives in [`example/`](example/). It is not part of the published npm package. On launch, the demo asks the store or operating system for an age range only when that platform says the request is required, stores only the resulting age bracket on the device, and explains why on the What's New sheet.

## TestFlight

Apple's TestFlight **What to Test** banner is shown by the TestFlight app before launch — this sheet does not replace it. Auto-present runs after your app is ready (use `autoPresentReady` + `presentationDelayMs` so it appears after splash and other startup UI).

## License

MIT — see [Notelet](https://github.com/mykolaharmash/notelet) for the original SwiftUI inspiration (unofficial companion, no affiliation).

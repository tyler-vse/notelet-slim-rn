# Notelet Slim RN

Cross-platform Expo / React Native release notes sheet inspired by [Notelet](https://github.com/mykolaharmash/notelet). Reuse your App Store and Google Play **What's New** copy in-app — one source of truth for store listings and upgrade prompts.

Built by [SetSync Central](https://setsynccentral.com); dogfooded in SetSync Central, RecDeck, and TV Timecard.

## Install from GitHub

```bash
npm install github:tyler-vse/notelet-slim-rn#v0.1.2
```

Peer dependencies: `expo-application`, `expo-localization`, `expo-symbols` (optional on Android), `@react-native-async-storage/async-storage`, `react`, `react-native`.

## Presentation

The sheet is a **transparent overlay** with a single content-height bottom card (not an iOS `pageSheet`). Theme `background` is the dimmed scrim; `surface` is the card. Use `onAccent` for CTA label color when `accent` is a light button fill (e.g. white).

## Usage

1. Maintain store copy under `release-notes/app-store/<version>-ios.txt` and `<version>-android.txt` (NEW / CHANGES sections).
2. Run a build-time generator to produce a bundled manifest (see SetSync Central's `scripts/generate-in-app-notes.js`).
3. Mount the sheet at your app root:

```tsx
import { NoteletSlimSheet, useNoteletSlim } from 'notelet-slim-rn';
import { releaseNotesManifest } from './release-notes/generated/manifest';

function AppNoteletHost({ children }: { children: React.ReactNode }) {
  const { visible, sections, appVersion, dismiss } = useNoteletSlim({
    manifest: releaseNotesManifest,
    version: 'current',
    configuration: {
      upgradeOnly: true,
      presentationDelayMs: 1200, // after splash / startup gates
      storageKeyPrefix: '@notelet-slim-rn/my-app',
    },
  });

  return (
    <>
      {children}
      <NoteletSlimSheet
        visible={visible}
        sections={sections}
        appVersion={appVersion}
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

Row icons are SF Symbols. The parser picks a symbol from each bullet’s title/description via a curated keyword map (contacts, PDF, sync, bug fixes, and so on), falling back to `sparkles` for NEW and `arrow.triangle.2.circlepath` for CHANGES. You can still set `symbolSystemName` on a manifest row to override.

## TestFlight

Apple's TestFlight **What to Test** banner is shown by the TestFlight app before launch — this sheet does not replace it. Auto-present runs after your app is ready (use `autoPresentReady` + `presentationDelayMs` so it appears after splash and other startup UI).

## License

MIT — see [Notelet](https://github.com/mykolaharmash/notelet) for the original SwiftUI inspiration (unofficial companion, no affiliation).

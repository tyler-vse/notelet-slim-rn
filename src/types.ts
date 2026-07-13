export type NoteletSlimRow = {
  symbolSystemName: string;
  title: string;
  description?: string;
};

export type NoteletSlimSection = {
  title: string;
  rows: NoteletSlimRow[];
};

export type NoteletSlimPlatformNotes = Record<string, NoteletSlimSection[]>;

export type NoteletSlimVersionNotes = {
  ios?: NoteletSlimPlatformNotes;
  android?: NoteletSlimPlatformNotes;
};

/** Bundled release notes keyed by semver. */
export type NoteletSlimManifest = Record<string, NoteletSlimVersionNotes>;

export type NoteletSlimTheme = {
  /** Scrim / backdrop color behind the sheet (typically used at reduced opacity). */
  background: string;
  /** Sheet card fill. */
  surface: string;
  text: string;
  textMuted: string;
  /** Accent for icons and the primary CTA background. */
  accent: string;
  /** Text color on the CTA (must contrast with `accent`). */
  onAccent: string;
  border?: string;
};

export type NoteletSlimConfiguration = {
  title?: string;
  doneButtonLabel?: string;
  showVersionSubtitle?: boolean;
  storageKeyPrefix?: string;
  /** When true, skip auto-present on first install (last seen unset). */
  upgradeOnly?: boolean;
  /** Wait until true before auto-presenting (e.g. after splash / startup gates). Default true. */
  autoPresentReady?: boolean;
  /** Delay auto-present after ready so startup modals (TestFlight is external) can finish. */
  presentationDelayMs?: number;
};

export type NoteletSlimPresentedVersion = 'current' | { version: string } | null;

export const DEFAULT_THEME: NoteletSlimTheme = {
  background: '#101418',
  surface: '#1a2027',
  text: '#f2f5f8',
  textMuted: '#8b98a5',
  accent: '#4f8ef7',
  onAccent: '#ffffff',
  border: '#2e3842',
};

export const DEFAULT_CONFIGURATION: Required<
  Pick<
    NoteletSlimConfiguration,
    | 'title'
    | 'doneButtonLabel'
    | 'showVersionSubtitle'
    | 'storageKeyPrefix'
    | 'upgradeOnly'
    | 'autoPresentReady'
    | 'presentationDelayMs'
  >
> = {
  title: "What's New",
  doneButtonLabel: 'Done',
  showVersionSubtitle: true,
  storageKeyPrefix: '@notelet-slim-rn',
  upgradeOnly: true,
  autoPresentReady: true,
  presentationDelayMs: 0,
};

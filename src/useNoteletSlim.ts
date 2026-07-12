import { getLocales } from 'expo-localization';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { resolveNotes } from './resolve';
import { getLastSeenVersion, markCurrentVersionSeen, resetSeenVersion } from './storage';
import type {
  NoteletSlimConfiguration,
  NoteletSlimManifest,
  NoteletSlimPresentedVersion,
  NoteletSlimSection,
} from './types';
import { DEFAULT_CONFIGURATION } from './types';
import { getCurrentAppVersion } from './version';

export type UseNoteletSlimOptions = {
  manifest: NoteletSlimManifest;
  /** Auto-present for current app version when unset. Pass null to disable auto-present. */
  version?: NoteletSlimPresentedVersion;
  configuration?: NoteletSlimConfiguration;
  onDismiss?: () => void;
};

export type UseNoteletSlimResult = {
  visible: boolean;
  sections: NoteletSlimSection[];
  appVersion: string;
  dismiss: () => void;
  present: () => void;
  /** Dev helper — clears seen version so auto-present can fire again. */
  resetSeen: () => Promise<void>;
};

function resolvePresentedVersion(version: NoteletSlimPresentedVersion | undefined): string | null {
  if (version === null || version === undefined) return null;
  if (version === 'current') return getCurrentAppVersion();
  return version.version;
}

function deviceLocale(): string {
  try {
    const locales = getLocales();
    return locales[0]?.languageCode ?? 'en';
  } catch {
    return 'en';
  }
}

export function useNoteletSlim({
  manifest,
  version = 'current',
  configuration,
  onDismiss,
}: UseNoteletSlimOptions): UseNoteletSlimResult {
  const config = { ...DEFAULT_CONFIGURATION, ...configuration };
  const appVersion = getCurrentAppVersion();
  const targetVersion = resolvePresentedVersion(version);

  const sections = useMemo(() => {
    if (!targetVersion) return [];
    return resolveNotes({
      manifest,
      version: targetVersion,
      locale: deviceLocale(),
    });
  }, [manifest, targetVersion]);

  const [visible, setVisible] = useState(false);
  const [manualPresent, setManualPresent] = useState(false);
  const [checked, setChecked] = useState(false);
  const delayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      if (manualPresent) {
        setChecked(true);
        return;
      }

      if (version === null || !targetVersion || sections.length === 0) {
        setVisible(false);
        setChecked(true);
        return;
      }

      if (!config.autoPresentReady) {
        setVisible(false);
        return;
      }

      const lastSeen = await getLastSeenVersion(config.storageKeyPrefix);
      if (cancelled) return;

      if (config.upgradeOnly && !lastSeen) {
        await markCurrentVersionSeen(config.storageKeyPrefix);
        setVisible(false);
        setChecked(true);
        return;
      }

      const shouldShow = lastSeen !== targetVersion;
      if (!shouldShow) {
        setVisible(false);
        setChecked(true);
        return;
      }

      if (delayTimerRef.current) {
        clearTimeout(delayTimerRef.current);
      }

      delayTimerRef.current = setTimeout(() => {
        if (!cancelled) {
          setVisible(true);
          setChecked(true);
        }
      }, config.presentationDelayMs);
    })();

    return () => {
      cancelled = true;
      if (delayTimerRef.current) {
        clearTimeout(delayTimerRef.current);
        delayTimerRef.current = null;
      }
    };
  }, [
    config.autoPresentReady,
    config.presentationDelayMs,
    config.storageKeyPrefix,
    config.upgradeOnly,
    manualPresent,
    sections.length,
    targetVersion,
    version,
  ]);

  const dismiss = useCallback(() => {
    void (async () => {
      if (version === 'current' || (typeof version === 'object' && version?.version === appVersion)) {
        await markCurrentVersionSeen(config.storageKeyPrefix);
      }
      setManualPresent(false);
      setVisible(false);
      onDismiss?.();
    })();
  }, [appVersion, config.storageKeyPrefix, onDismiss, version]);

  const present = useCallback(() => {
    if (sections.length === 0) return;
    setManualPresent(true);
    setVisible(true);
  }, [sections.length]);

  const resetSeen = useCallback(async () => {
    await resetSeenVersion(config.storageKeyPrefix);
    setManualPresent(false);
    setVisible(false);
    setChecked(false);
  }, [config.storageKeyPrefix]);

  const isVisible = (checked || manualPresent) && visible && sections.length > 0;

  return {
    visible: isVisible,
    sections,
    appVersion,
    dismiss,
    present,
    resetSeen,
  };
}

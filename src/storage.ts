import AsyncStorage from '@react-native-async-storage/async-storage';

import { getCurrentAppVersion } from './version';

const LAST_SEEN_SUFFIX = '/last_seen_version';

function storageKey(prefix: string): string {
  return `${prefix}${LAST_SEEN_SUFFIX}`;
}

export async function getLastSeenVersion(keyPrefix: string): Promise<string | null> {
  return AsyncStorage.getItem(storageKey(keyPrefix));
}

export async function markCurrentVersionSeen(keyPrefix: string): Promise<void> {
  await AsyncStorage.setItem(storageKey(keyPrefix), getCurrentAppVersion());
}

export async function markVersionSeen(keyPrefix: string, version: string): Promise<void> {
  await AsyncStorage.setItem(storageKey(keyPrefix), version);
}

export async function resetSeenVersion(keyPrefix: string): Promise<void> {
  await AsyncStorage.removeItem(storageKey(keyPrefix));
}

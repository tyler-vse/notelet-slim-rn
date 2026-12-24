import { requireOptionalNativeModule } from 'expo-modules-core';

export type AgeBracket = 'under13' | '13to15' | '16to17' | '18plus';

export type AgeSignalReason =
  | 'shared'
  | 'not_eligible'
  | 'not_shared'
  | 'verification_required'
  | 'unavailable'
  | 'error';

export type AgeSignalResult = {
  requested: boolean;
  bracket: AgeBracket | null;
  reason: AgeSignalReason;
};

type NativeModule = {
  requestAgeBracket(): Promise<AgeSignalResult>;
};

const nativeModule = requireOptionalNativeModule<NativeModule>('NoteletAgeSignals');

/** Ask the store or OS for an age range only when the platform says it is required. */
export async function requestAgeBracket(): Promise<AgeSignalResult> {
  if (!nativeModule) {
    return { requested: false, bracket: null, reason: 'unavailable' };
  }

  try {
    const result = await nativeModule.requestAgeBracket();
    return {
      requested: Boolean(result?.requested),
      bracket: result?.bracket ?? null,
      reason: result?.reason ?? 'unavailable',
    };
  } catch {
    return { requested: false, bracket: null, reason: 'error' };
  }
}

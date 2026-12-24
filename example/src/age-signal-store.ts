import AsyncStorage from '@react-native-async-storage/async-storage';
import { requestAgeBracket } from 'notelet-age-signals';

import { AGE_BRACKET_STORAGE_KEY, isAgeBracket, type AgeBracket } from './age-bracket';

/** Request the platform age signal when required and keep only the bracket on device. */
export async function requestAndStoreAgeBracket(): Promise<AgeBracket | null> {
  const result = await requestAgeBracket();
  if (result.bracket && isAgeBracket(result.bracket)) {
    await AsyncStorage.setItem(AGE_BRACKET_STORAGE_KEY, result.bracket);
    return result.bracket;
  }

  const stored = await AsyncStorage.getItem(AGE_BRACKET_STORAGE_KEY);
  return isAgeBracket(stored) ? stored : null;
}

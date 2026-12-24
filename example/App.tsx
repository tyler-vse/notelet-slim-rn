import { StatusBar } from 'expo-status-bar';
import * as Linking from 'expo-linking';
import { NoteletSlimSheet, useNoteletSlim } from 'notelet-slim-rn';
import { useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { requestAndStoreAgeBracket } from './src/age-signal-store';
import { DEMO_VERSION, manifestForLength, type NoteLength } from './src/notes';
import { THEME_LABELS, THEMES, type ThemeName } from './src/themes';

const LENGTHS: NoteLength[] = ['short', 'medium', 'long'];
const THEME_NAMES: ThemeName[] = ['midnight', 'paper', 'forest', 'sunset'];

const noteletConfig = {
  upgradeOnly: false,
  presentationDelayMs: 400,
  storageKeyPrefix: '@notelet-slim-rn/demo',
  androidPackageName: 'com.setsynccentral.noteletslimrn',
};

function isHexColor(value: string): boolean {
  return /^#([0-9a-fA-F]{6})$/.test(value.trim());
}

export default function App() {
  const [length, setLength] = useState<NoteLength>('medium');
  const [themeName, setThemeName] = useState<ThemeName>('midnight');
  const [accentDraft, setAccentDraft] = useState(THEMES.midnight.accent);
  const [ageReady, setAgeReady] = useState(false);

  const theme = useMemo(() => {
    const base = THEMES[themeName];
    if (!isHexColor(accentDraft)) return base;
    return { ...base, accent: accentDraft.trim() };
  }, [accentDraft, themeName]);

  const manifest = useMemo(() => manifestForLength(length), [length]);

  const { visible, sections, appVersion, dismiss, present } = useNoteletSlim({
    manifest,
    version: { version: DEMO_VERSION },
    configuration: {
      ...noteletConfig,
      autoPresentReady: ageReady,
    },
  });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await requestAndStoreAgeBracket();
      } finally {
        if (!cancelled) setAgeReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const homeBackground = themeName === 'paper' ? '#eef3f7' : '#0E1216';
  const homeText = themeName === 'paper' ? '#1b242c' : '#f2f5f8';
  const homeMuted = themeName === 'paper' ? '#5c6b76' : '#8b98a5';

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: homeBackground }]}>
      <StatusBar style={themeName === 'paper' ? 'dark' : 'light'} />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.kicker, { color: theme.accent }]}>PLAYGROUND</Text>
        <Text style={[styles.title, { color: homeText }]}>Notelet Slim RN</Text>
        <Text style={[styles.subtitle, { color: homeMuted }]}>
          Playground for list length and theme colors. Tweak themes, then open the sheet — the real
          package lives on GitHub.
        </Text>
        <Text style={[styles.version, { color: homeMuted }]}>v{DEMO_VERSION}</Text>

        <Text style={[styles.label, { color: homeMuted }]}>Note length</Text>
        <View style={styles.row}>
          {LENGTHS.map((item) => (
            <Chip
              key={item}
              label={item}
              selected={length === item}
              accent={theme.accent}
              text={homeText}
              onPress={() => setLength(item)}
            />
          ))}
        </View>

        <Text style={[styles.label, { color: homeMuted }]}>Theme</Text>
        <View style={styles.row}>
          {THEME_NAMES.map((item) => (
            <Chip
              key={item}
              label={THEME_LABELS[item]}
              selected={themeName === item}
              accent={theme.accent}
              text={homeText}
              onPress={() => {
                setThemeName(item);
                setAccentDraft(THEMES[item].accent);
              }}
            />
          ))}
        </View>

        <Text style={[styles.label, { color: homeMuted }]}>Accent hex</Text>
        <TextInput
          value={accentDraft}
          onChangeText={setAccentDraft}
          autoCapitalize="none"
          autoCorrect={false}
          placeholder="#4f8ef7"
          placeholderTextColor={homeMuted}
          style={[
            styles.input,
            {
              color: homeText,
              borderColor: theme.border ?? homeMuted,
              backgroundColor: theme.surface,
            },
          ]}
        />

        <Pressable
          onPress={present}
          style={[styles.primary, { backgroundColor: theme.accent }]}
          accessibilityRole="button"
          accessibilityLabel="Show What's New">
          <Text style={[styles.primaryText, { color: theme.onAccent }]}>Show What's New</Text>
        </Pressable>

        <Pressable
          onPress={() => {
            void Linking.openURL('https://github.com/tyler-vse/notelet-slim-rn');
          }}
          accessibilityRole="link">
          <Text style={[styles.link, { color: theme.accent }]}>GitHub repo</Text>
        </Pressable>
        <Pressable
          onPress={() => {
            void Linking.openURL('https://github.com/tyler-vse/notelet-slim-rn/issues');
          }}
          accessibilityRole="link">
          <Text style={[styles.link, { color: theme.accent }]}>GitHub issues</Text>
        </Pressable>
      </ScrollView>

      <NoteletSlimSheet
        visible={visible}
        sections={sections}
        appVersion={appVersion}
        configuration={noteletConfig}
        theme={theme}
        onDismiss={dismiss}
      />
    </SafeAreaView>
  );
}

function Chip({
  label,
  selected,
  accent,
  text,
  onPress,
}: {
  label: string;
  selected: boolean;
  accent: string;
  text: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        {
          borderColor: selected ? accent : '#3a4550',
          backgroundColor: selected ? accent : 'transparent',
        },
      ]}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={label}>
      <Text style={[styles.chipText, { color: selected ? '#ffffff' : text }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 40,
    gap: 10,
  },
  kicker: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.6,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 22,
  },
  version: {
    fontSize: 14,
    marginBottom: 8,
  },
  label: {
    marginTop: 8,
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chipText: {
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
  primary: {
    marginTop: 12,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryText: {
    fontSize: 16,
    fontWeight: '700',
  },
  link: {
    fontSize: 15,
    fontWeight: '600',
    paddingVertical: 4,
  },
});

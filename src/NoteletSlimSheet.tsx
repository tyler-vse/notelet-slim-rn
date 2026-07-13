import React from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import type { NoteletSlimConfiguration, NoteletSlimSection, NoteletSlimTheme } from './types';
import { DEFAULT_CONFIGURATION, DEFAULT_THEME } from './types';

type SymbolComponent = React.ComponentType<{
  name: string;
  size?: number;
  tintColor?: string;
}>;

let SymbolView: SymbolComponent | null = null;

if (Platform.OS === 'ios') {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    SymbolView = require('expo-symbols').SymbolView;
  } catch {
    SymbolView = null;
  }
}

function RowIcon({ name, color }: { name: string; color: string }) {
  if (SymbolView) {
    return (
      <View style={styles.iconWrap}>
        <SymbolView name={name as never} size={22} tintColor={color} />
      </View>
    );
  }

  return <View style={[styles.iconFallback, { backgroundColor: color }]} />;
}

export type NoteletSlimSheetProps = {
  visible: boolean;
  sections: NoteletSlimSection[];
  appVersion?: string;
  theme?: Partial<NoteletSlimTheme>;
  configuration?: NoteletSlimConfiguration;
  onDismiss: () => void;
};

export function NoteletSlimSheet({
  visible,
  sections,
  appVersion,
  theme: themeOverride,
  configuration,
  onDismiss,
}: NoteletSlimSheetProps) {
  const theme = { ...DEFAULT_THEME, ...themeOverride };
  const config = { ...DEFAULT_CONFIGURATION, ...configuration };

  if (!visible || sections.length === 0) {
    return null;
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      presentationStyle={Platform.OS === 'ios' ? 'overFullScreen' : undefined}
      onRequestClose={onDismiss}
      statusBarTranslucent>
      <View style={styles.container}>
        <Pressable
          style={[styles.scrim, { backgroundColor: theme.background }]}
          onPress={onDismiss}
          accessibilityRole="button"
          accessibilityLabel="Dismiss"
        />
        <View style={[styles.sheet, { backgroundColor: theme.surface }]}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: theme.text }]}>{config.title}</Text>
            {config.showVersionSubtitle && appVersion ? (
              <Text style={[styles.subtitle, { color: theme.textMuted }]}>Version {appVersion}</Text>
            ) : null}
          </View>

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            bounces={false}>
            {sections.map((section) => (
              <View key={section.title} style={styles.section}>
                <Text style={[styles.sectionTitle, { color: theme.textMuted }]}>{section.title}</Text>
                {section.rows.map((row, index) => (
                  <View
                    key={`${section.title}-${index}`}
                    style={[styles.row, { borderBottomColor: theme.border ?? theme.textMuted }]}>
                    <RowIcon name={row.symbolSystemName} color={theme.accent} />
                    <View style={styles.rowBody}>
                      <Text style={[styles.rowTitle, { color: theme.text }]}>{row.title}</Text>
                      {row.description ? (
                        <Text style={[styles.rowDescription, { color: theme.textMuted }]}>
                          {row.description}
                        </Text>
                      ) : null}
                    </View>
                  </View>
                ))}
              </View>
            ))}
          </ScrollView>

          <Pressable
            style={[styles.doneButton, { backgroundColor: theme.accent }]}
            onPress={onDismiss}
            accessibilityRole="button"
            accessibilityLabel={config.doneButtonLabel}>
            <Text style={[styles.doneButtonText, { color: theme.onAccent }]}>
              {config.doneButtonLabel}
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  scrim: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.45,
  },
  sheet: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 28,
    paddingHorizontal: 20,
    paddingBottom: Platform.OS === 'ios' ? 34 : 24,
    maxHeight: '90%',
  },
  header: {
    marginBottom: 16,
    gap: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '500',
  },
  scroll: {
    flexGrow: 0,
    flexShrink: 1,
  },
  scrollContent: {
    paddingBottom: 16,
    gap: 20,
  },
  section: {
    gap: 4,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.6,
    marginBottom: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  iconWrap: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconFallback: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 6,
    marginHorizontal: 11,
    opacity: 0.9,
  },
  rowBody: {
    flex: 1,
    gap: 4,
  },
  rowTitle: {
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 22,
  },
  rowDescription: {
    fontSize: 14,
    lineHeight: 20,
  },
  doneButton: {
    marginTop: 12,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  doneButtonText: {
    fontSize: 17,
    fontWeight: '700',
  },
});

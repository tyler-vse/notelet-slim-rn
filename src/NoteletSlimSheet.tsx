import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Dimensions,
  Modal,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { displayTitleForSection } from './page-titles';
import { requestAppReview } from './request-review';
import { storeDisplayName } from './store-links';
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

function RowIcon({ name, color, size = 22 }: { name: string; color: string; size?: number }) {
  if (SymbolView) {
    return (
      <View style={styles.iconWrap}>
        <SymbolView name={name as never} size={size} tintColor={color} />
      </View>
    );
  }

  return <View style={[styles.iconFallback, { backgroundColor: color }]} />;
}

/** Five filled stars. Tapping them starts the same rating flow as the primary button. */
function ReviewStars({
  color,
  onPress,
  disabled,
  label,
}: {
  color: string;
  onPress: () => void;
  disabled: boolean;
  label: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      style={({ pressed }) => [styles.reviewStars, { opacity: pressed || disabled ? 0.6 : 1 }]}>
      {SymbolView
        ? [0, 1, 2, 3, 4].map((i) => (
            <SymbolView key={i} name={'star.fill' as never} size={28} tintColor={color} />
          ))
        : [0, 1, 2, 3, 4].map((i) => (
            <Text key={i} style={[styles.reviewStarFallback, { color }]}>
              ★
            </Text>
          ))}
    </Pressable>
  );
}

type ContentPage = {
  kind: 'content';
  key: string;
  title: string;
  section: NoteletSlimSection;
};

type ReviewPage = {
  kind: 'review';
  key: 'review';
  title: string;
  description: string;
};

type SheetPage = ContentPage | ReviewPage;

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

  const contentSections = useMemo(
    () => sections.filter((section) => section.rows.length > 0),
    [sections]
  );

  const pages = useMemo<SheetPage[]>(() => {
    if (contentSections.length === 0) return [];

    const contentPages: ContentPage[] = contentSections.map((section, index) => ({
      kind: 'content',
      key: `content-${index}-${section.title}`,
      title: displayTitleForSection(section.title),
      section,
    }));

    const store = storeDisplayName(Platform.OS);
    const description = config.reviewPageDescription.includes('{store}')
      ? config.reviewPageDescription.replace(/\{store\}/g, store)
      : config.reviewPageDescription;

    return [
      ...contentPages,
      {
        kind: 'review',
        key: 'review',
        title: config.reviewPageTitle,
        description,
      },
    ];
  }, [config.reviewPageDescription, config.reviewPageTitle, contentSections]);

  const [pageIndex, setPageIndex] = useState(0);
  const [pageWidth, setPageWidth] = useState(
    () => Math.max(0, Dimensions.get('window').width - 40)
  );
  const [pageHeights, setPageHeights] = useState<Record<string, number>>({});
  const [reviewBusy, setReviewBusy] = useState(false);
  const pagerRef = useRef<ScrollView>(null);

  useEffect(() => {
    if (visible) {
      setPageIndex(0);
      setReviewBusy(false);
      setPageHeights({});
      if (pageWidth > 0) {
        pagerRef.current?.scrollTo({ x: 0, animated: false });
      }
    }
  }, [visible, pageWidth]);

  const pagerHeight = useMemo(() => {
    const heights = Object.values(pageHeights);
    if (heights.length === 0) return undefined;
    return Math.max(220, ...heights);
  }, [pageHeights]);

  const recordPageHeight = useCallback((key: string, height: number) => {
    if (height <= 0) return;
    setPageHeights((prev) => (prev[key] === height ? prev : { ...prev, [key]: height }));
  }, []);

  const goToPage = useCallback(
    (index: number) => {
      const next = Math.max(0, Math.min(index, pages.length - 1));
      setPageIndex(next);
      if (pageWidth > 0) {
        pagerRef.current?.scrollTo({ x: next * pageWidth, animated: true });
      }
    },
    [pageWidth, pages.length]
  );

  const onMomentumScrollEnd = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (pageWidth <= 0) return;
      const next = Math.round(event.nativeEvent.contentOffset.x / pageWidth);
      setPageIndex(Math.max(0, Math.min(next, pages.length - 1)));
    },
    [pageWidth, pages.length]
  );

  const startReview = useCallback(async () => {
    if (reviewBusy) return;
    setReviewBusy(true);
    try {
      await requestAppReview({
        iosAppStoreId: configuration?.iosAppStoreId,
        androidPackageName: configuration?.androidPackageName,
      });
    } finally {
      setReviewBusy(false);
      onDismiss();
    }
  }, [
    configuration?.androidPackageName,
    configuration?.iosAppStoreId,
    onDismiss,
    reviewBusy,
  ]);

  const handlePrimary = useCallback(async () => {
    const isLast = pageIndex >= pages.length - 1;
    if (!isLast) {
      goToPage(pageIndex + 1);
      return;
    }
    await startReview();
  }, [goToPage, pageIndex, pages.length, startReview]);

  if (!visible || pages.length === 0) {
    return null;
  }

  const isLastPage = pageIndex >= pages.length - 1;
  const primaryLabel = isLastPage ? config.reviewButtonLabel : config.nextButtonLabel;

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
          <View
            style={[styles.pagerHost, pagerHeight != null ? { height: pagerHeight } : null]}
            onLayout={(event) => {
              const width = event.nativeEvent.layout.width;
              if (width > 0 && width !== pageWidth) {
                setPageWidth(width);
              }
            }}>
            <ScrollView
              ref={pagerRef}
              horizontal
              pagingEnabled
              nestedScrollEnabled
              showsHorizontalScrollIndicator={false}
              bounces={false}
              onMomentumScrollEnd={onMomentumScrollEnd}
              style={styles.pager}
              contentContainerStyle={[
                styles.pagerContent,
                pagerHeight != null ? { minHeight: pagerHeight } : null,
              ]}>
              {pages.map((item, index) => (
                <View
                  key={item.key}
                  style={[
                    styles.page,
                    {
                      width: pageWidth || undefined,
                      minHeight: pagerHeight,
                    },
                  ]}
                  onLayout={(event) => {
                    recordPageHeight(item.key, event.nativeEvent.layout.height);
                  }}>
                  {item.kind === 'review' ? (
                    <>
                      <View style={styles.header}>
                        <Text style={[styles.title, { color: theme.text }]}>{item.title}</Text>
                      </View>
                      <ScrollView
                        style={styles.pageScroll}
                        contentContainerStyle={styles.reviewContent}
                        showsVerticalScrollIndicator={false}
                        bounces={false}
                        nestedScrollEnabled>
                        <ReviewStars
                          color={theme.accent}
                          label={config.reviewButtonLabel}
                          disabled={reviewBusy}
                          onPress={() => {
                            void startReview();
                          }}
                        />
                        <Text style={[styles.reviewDescription, { color: theme.textMuted }]}>
                          {item.description}
                        </Text>
                      </ScrollView>
                    </>
                  ) : (
                    <>
                      <View style={styles.header}>
                        <Text style={[styles.title, { color: theme.text }]}>{item.title}</Text>
                        {config.showVersionSubtitle && appVersion && index === 0 ? (
                          <Text style={[styles.subtitle, { color: theme.textMuted }]}>
                            Version {appVersion}
                          </Text>
                        ) : null}
                      </View>
                      <ScrollView
                        style={styles.pageScroll}
                        contentContainerStyle={styles.scrollContent}
                        showsVerticalScrollIndicator={false}
                        bounces={false}
                        nestedScrollEnabled>
                        {item.section.rows.map((row, rowIndex) => (
                          <View
                            key={`${item.key}-${rowIndex}`}
                            style={[
                              styles.row,
                              { borderBottomColor: theme.border ?? theme.textMuted },
                            ]}>
                            <RowIcon name={row.symbolSystemName} color={theme.accent} />
                            <View style={styles.rowBody}>
                              <Text style={[styles.rowTitle, { color: theme.text }]}>
                                {row.title}
                              </Text>
                              {row.description ? (
                                <Text style={[styles.rowDescription, { color: theme.textMuted }]}>
                                  {row.description}
                                </Text>
                              ) : null}
                            </View>
                          </View>
                        ))}
                      </ScrollView>
                    </>
                  )}
                </View>
              ))}
            </ScrollView>
          </View>

          <View style={styles.footer}>
            {pages.length > 1 ? (
              <View
                style={styles.dots}
                accessibilityRole="text"
                accessibilityLabel={`Page ${pageIndex + 1} of ${pages.length}`}>
                {pages.map((page, index) => (
                  <View
                    key={page.key}
                    style={[
                      styles.dot,
                      {
                        backgroundColor: theme.text,
                        opacity: index === pageIndex ? 0.35 : 0.15,
                        width: index === pageIndex ? 14 : 7,
                      },
                    ]}
                  />
                ))}
              </View>
            ) : null}

            <Pressable
              style={[styles.doneButton, { backgroundColor: theme.accent }]}
              onPress={() => {
                void handlePrimary();
              }}
              disabled={reviewBusy}
              accessibilityRole="button"
              accessibilityLabel={primaryLabel}>
              <Text style={[styles.doneButtonText, { color: theme.onAccent }]}>{primaryLabel}</Text>
            </Pressable>

            {/* Always reserve the dismiss row so sheet height stays put across pages. */}
            <Pressable
              style={[styles.secondaryButton, !isLastPage ? styles.secondaryButtonHidden : null]}
              onPress={onDismiss}
              disabled={!isLastPage}
              pointerEvents={isLastPage ? 'auto' : 'none'}
              accessibilityRole="button"
              accessibilityLabel={config.doneButtonLabel}
              accessibilityElementsHidden={!isLastPage}
              importantForAccessibility={isLastPage ? 'yes' : 'no-hide-descendants'}>
              <Text style={[styles.secondaryButtonText, { color: theme.textMuted }]}>
                {config.doneButtonLabel}
              </Text>
            </Pressable>
          </View>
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
  pagerHost: {
    flexGrow: 0,
    flexShrink: 1,
    minHeight: 220,
  },
  pager: {
    flexGrow: 0,
  },
  pagerContent: {
    alignItems: 'flex-start',
  },
  page: {
    flexGrow: 0,
    flexShrink: 1,
  },
  header: {
    marginBottom: 16,
    gap: 4,
    paddingRight: 4,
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
  pageScroll: {
    flexGrow: 0,
    flexShrink: 1,
    maxHeight: 360,
  },
  scrollContent: {
    paddingBottom: 8,
  },
  reviewContent: {
    paddingBottom: 8,
    paddingTop: 8,
    gap: 16,
    alignItems: 'flex-start',
  },
  reviewStars: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  reviewStarFallback: {
    fontSize: 28,
    lineHeight: 32,
  },
  reviewDescription: {
    fontSize: 16,
    lineHeight: 24,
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
  footer: {
    marginTop: 12,
    gap: 10,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    paddingTop: 4,
    paddingBottom: 2,
  },
  dot: {
    height: 7,
    borderRadius: 4,
  },
  doneButton: {
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  doneButtonText: {
    fontSize: 17,
    fontWeight: '700',
  },
  secondaryButton: {
    paddingVertical: 8,
    alignItems: 'center',
  },
  secondaryButtonHidden: {
    opacity: 0,
  },
  secondaryButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
});

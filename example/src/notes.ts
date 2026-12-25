import type { NoteletSlimManifest, NoteletSlimSection } from 'notelet-slim-rn';

export type NoteLength = 'short' | 'medium' | 'long';

const AGE_EXPLAINER = {
  symbolSystemName: 'person.crop.circle',
  title: 'Why we ask for an age range',
  description:
    'In some places, apps now check an age range from the app store or phone when they open. We save only that range on this device. We never ask you to type or change your age, and this demo works the same for everyone.',
};

const SHORT: NoteletSlimSection[] = [
  {
    title: 'NEW',
    rows: [
      AGE_EXPLAINER,
      {
        symbolSystemName: 'sparkles',
        title: 'One crisp highlight',
        description: 'Short lists keep the sheet tight — ideal for a single punchy upgrade.',
      },
    ],
  },
  {
    title: 'CHANGES',
    rows: [
      {
        symbolSystemName: 'paintbrush',
        title: 'Tiny polish pass',
        description: 'Two bullets total. Blink and you might miss scrolling.',
      },
    ],
  },
];

const MEDIUM: NoteletSlimSection[] = [
  {
    title: 'NEW',
    rows: [
      AGE_EXPLAINER,
      {
        symbolSystemName: 'sparkles',
        title: "What's New, but make it snappy",
        description: 'A sheet that appears after you upgrade — not another TestFlight banner.',
      },
      {
        symbolSystemName: 'doc.text',
        title: 'Your store copy, in-app',
        description: 'Reuse the same NEW / CHANGES bullets you already write for the App Store.',
      },
      {
        symbolSystemName: 'iphone',
        title: 'Hello from Notelet Slim RN',
        description: 'This build exists so you can poke the sheet on a real device.',
      },
    ],
  },
  {
    title: 'CHANGES',
    rows: [
      {
        symbolSystemName: 'wrench.and.screwdriver',
        title: 'Nothing important broke',
        description: 'We pinky-promise. Mostly.',
      },
      {
        symbolSystemName: 'ant',
        title: 'Fewer mystery bugs',
        description: 'Or at least they have cooler names now.',
      },
    ],
  },
];

const LONG: NoteletSlimSection[] = [
  {
    title: 'NEW',
    rows: [
      AGE_EXPLAINER,
      {
        symbolSystemName: 'sparkles',
        title: 'Scroll-friendly epics',
        description: 'Long release notes still need a calm card — this list stretches the sheet on purpose.',
      },
      {
        symbolSystemName: 'rectangle.on.rectangle',
        title: 'Theme playground',
        description: 'Tweaking accent and surface live is how you proof contrast before shipping.',
      },
      {
        symbolSystemName: 'text.alignleft',
        title: 'Length switcher',
        description: 'Flip between short, medium, and long to feel density on device.',
      },
      {
        symbolSystemName: 'iphone',
        title: 'TestFlight-ready demo',
        description: 'Same overlay you would mount at the root of a real product app.',
      },
      {
        symbolSystemName: 'globe',
        title: 'Locale-ready structure',
        description: 'Manifests can carry per-language sections; this demo sticks to English.',
      },
      {
        symbolSystemName: 'wifi.slash',
        title: 'No network required',
        description: 'Notes ship in the binary. Instant, offline, deterministic.',
      },
    ],
  },
  {
    title: 'CHANGES',
    rows: [
      {
        symbolSystemName: 'paintbrush',
        title: 'Calmer long-list spacing',
        description: 'Rows stay readable when the card has to scroll.',
      },
      {
        symbolSystemName: 'circle.lefthalf.filled',
        title: 'Theme tokens stay honest',
        description: 'Background, surface, text, and accent are still plain hex.',
      },
      {
        symbolSystemName: 'hand.tap',
        title: 'Show sheet stays one tap',
        description: 'Open the overlay again after you dismiss it.',
      },
      {
        symbolSystemName: 'link',
        title: 'GitHub stays one tap away',
        description: 'Repo and issues links are on the playground home.',
      },
      {
        symbolSystemName: 'checkmark.circle',
        title: 'Same package as production',
        description: 'SetSync Central, RecDeck, and TV Timecard mount this sheet the same way.',
      },
      {
        symbolSystemName: 'star',
        title: 'Review page still last',
        description: 'The soft rating nudge stays at the end of the pager.',
      },
      {
        symbolSystemName: 'arrow.triangle.2.circlepath',
        title: 'No surprise reloads',
        description: 'Switching length or theme rebuilds the notes in memory only.',
      },
    ],
  },
];

export const DEMO_VERSION = '1.0.0';

export function manifestForLength(length: NoteLength): NoteletSlimManifest {
  const sections = length === 'short' ? SHORT : length === 'long' ? LONG : MEDIUM;
  return {
    [DEMO_VERSION]: {
      android: { en: sections },
      ios: { en: sections },
    },
  };
}

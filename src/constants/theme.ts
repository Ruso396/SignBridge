/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://unistyl.es/), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#111816',
    background: '#ffffff',
    backgroundElement: '#F0F0F3',
    backgroundSelected: '#E0E1E6',
    textSecondary: '#5E6B67',
    brand: '#0F766E',
    brandStrong: '#115E59',
    brandSoft: '#D9F3EE',
    border: '#DCE5E2',
    surface: '#F6FAF8',
    surfaceRaised: '#FFFFFF',
    danger: '#B91C1C',
    dangerSoft: '#FEE2E2',
    success: '#15803D',
    successSoft: '#DCFCE7',
    warning: '#B45309',
    warningSoft: '#FEF3C7',
    textInverse: '#FFFFFF',
  },
  dark: {
    text: '#F4F7F6',
    background: '#0B0F0E',
    backgroundElement: '#1A211F',
    backgroundSelected: '#26302D',
    textSecondary: '#A7B4B0',
    brand: '#5EEAD4',
    brandStrong: '#99F6E4',
    brandSoft: '#123B37',
    border: '#2A3331',
    surface: '#121817',
    surfaceRaised: '#1A2220',
    danger: '#F87171',
    dangerSoft: '#3B1616',
    success: '#4ADE80',
    successSoft: '#0F2A18',
    warning: '#FBBF24',
    warningSoft: '#3B2A0A',
    textInverse: '#04211E',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;

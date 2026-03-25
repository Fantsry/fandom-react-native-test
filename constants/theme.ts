/**
 * Fandom-style Game Wiki Theme
 * Dark theme similar to Fandom/Fandom.com
 */

import { Platform } from 'react-native';

// Fandom-inspired dark theme colors
export const WikiColors = {
  // Background colors
  bgPrimary: '#0d0d0d',      // Main background (almost black)
  bgSecondary: '#1a1a1a',    // Card/panel background
  bgTertiary: '#262626',     // Elevated surfaces
  bgHover: '#2d2d2d',        // Hover states
  
  // Accent colors (Fandom uses purple/pink)
  accent: '#fa005a',         // Fandom pink/red accent
  accentHover: '#ff1a6b',
  accentSecondary: '#00d6d6', // Cyan/teal secondary
  
  // Text colors
  textPrimary: '#f2f2f2',    // Main text (white-ish)
  textSecondary: '#a0a0a0',  // Secondary text
  textMuted: '#6b6b6b',      // Muted/placeholder text
  textLink: '#00d6d6',       // Link color (cyan)
  
  // Border colors
  border: '#333333',
  borderLight: '#404040',
  
  // Category colors
  category: {
    characters: '#ff5a1f',
    locations: '#34c759',
    items: '#ffd60a',
    lore: '#8b5cf6',
    enemies: '#ff3b30',
  },
  
  // Severity/Status colors
  success: '#34c759',
  warning: '#ffd60a',
  error: '#ff3b30',
  info: '#0a84ff',
};

// Legacy colors for compatibility
const tintColorLight = '#0a7ea4';
const tintColorDark = '#fa005a'; // Fandom pink

export const Colors = {
  light: {
    text: '#11181C',
    background: '#fff',
    tint: tintColorLight,
    icon: '#687076',
    tabIconDefault: '#687076',
    tabIconSelected: tintColorLight,
  },
  dark: {
    text: '#f2f2f2',
    background: '#0d0d0d',
    tint: tintColorDark,
    icon: '#a0a0a0',
    tabIconDefault: '#6b6b6b',
    tabIconSelected: tintColorDark,
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});

/**
 * MindPath Design System
 * 
 * Aesthetic Direction: "Soft Geometric"
 * - Warm, earthy tones that feel grounding
 * - Bold typography with personality
 * - Organic shapes with geometric precision
 * - Depth through layered shadows and gradients
 */

import { Platform } from 'react-native';

// Primary palette - Warm sage and terracotta
const primaryLight = '#3D6B59'; // Deep sage
const primaryDark = '#7FB69B';  // Soft mint

// Accent - Warm coral and gold
const accentCoral = '#E07A5F';
const accentGold = '#D4A574';
const accentLavender = '#9D8EC7';

// Crisis colors - Warm but attention-grabbing
const crisisRed = '#C94C4C';
const crisisRedDark = '#E76F6F';
const safeGreen = '#5B9A7D';

export const Colors = {
  light: {
    // Core colors - Warm cream base
    text: '#2D2A26',
    textSecondary: '#5C5650',
    textMuted: '#8B857D',
    background: '#FAF8F5',
    backgroundSecondary: '#F2EDE6',
    card: '#FFFFFF',
    cardElevated: '#FFFFFF',
    
    // Brand colors
    primary: primaryLight,
    primaryLight: '#E8F0EC',
    primaryMuted: '#8BAF9E',
    tint: primaryLight,
    
    // Accent
    accent: accentCoral,
    accentSecondary: accentGold,
    accentTertiary: accentLavender,
    
    // Semantic colors
    success: safeGreen,
    successLight: '#E3F0E9',
    warning: '#D4A574',
    warningLight: '#FBF3EA',
    error: crisisRed,
    errorLight: '#FAE8E8',
    crisis: crisisRed,
    crisisLight: '#FAE8E8',
    
    // UI elements
    icon: '#5C5650',
    iconMuted: '#A9A29A',
    border: '#E8E3DB',
    borderFocused: primaryLight,
    divider: '#F0EBE3',
    
    // Tab bar
    tabIconDefault: '#A9A29A',
    tabIconSelected: primaryLight,
    tabBackground: '#FFFFFF',
    
    // Overlays
    overlay: 'rgba(45, 42, 38, 0.6)',
    overlayLight: 'rgba(45, 42, 38, 0.3)',
    
    // Gradients
    gradientPrimary: ['#3D6B59', '#5B9A7D'],
    gradientCalm: ['#F2EDE6', '#FAF8F5'],
    gradientCrisis: ['#C94C4C', '#E07A5F'],
    gradientWarm: ['#E07A5F', '#D4A574'],
    gradientSoft: ['#9D8EC7', '#E8F0EC'],
  },
  dark: {
    // Core colors - Deep warm base
    text: '#F5F2EE',
    textSecondary: '#C9C3BA',
    textMuted: '#8B857D',
    background: '#1A1816',
    backgroundSecondary: '#242220',
    card: '#2D2A26',
    cardElevated: '#38342F',
    
    // Brand colors
    primary: primaryDark,
    primaryLight: '#2A3D34',
    primaryMuted: '#5B8A73',
    tint: primaryDark,
    
    // Accent
    accent: accentCoral,
    accentSecondary: accentGold,
    accentTertiary: accentLavender,
    
    // Semantic colors
    success: '#7FB69B',
    successLight: '#1F2E27',
    warning: '#D4A574',
    warningLight: '#2E261F',
    error: crisisRedDark,
    errorLight: '#2E1F1F',
    crisis: crisisRedDark,
    crisisLight: '#2E1F1F',
    
    // UI elements
    icon: '#C9C3BA',
    iconMuted: '#6B665F',
    border: '#38342F',
    borderFocused: primaryDark,
    divider: '#38342F',
    
    // Tab bar
    tabIconDefault: '#6B665F',
    tabIconSelected: primaryDark,
    tabBackground: '#242220',
    
    // Overlays
    overlay: 'rgba(0, 0, 0, 0.7)',
    overlayLight: 'rgba(0, 0, 0, 0.5)',
    
    // Gradients
    gradientPrimary: ['#5B9A7D', '#7FB69B'],
    gradientCalm: ['#242220', '#1A1816'],
    gradientCrisis: ['#C94C4C', '#E76F6F'],
    gradientWarm: ['#E07A5F', '#D4A574'],
    gradientSoft: ['#9D8EC7', '#2A3D34'],
  },
};

// Typography system - Distinctive but readable
export const Typography = {
  fontFamily: Platform.select({
    ios: {
      display: 'System',
      body: 'System',
      mono: 'Menlo',
    },
    android: {
      display: 'Roboto',
      body: 'Roboto',
      mono: 'monospace',
    },
    default: {
      display: 'System',
      body: 'System',
      mono: 'monospace',
    },
  }),
  
  // Font sizes - Generous for accessibility
  sizes: {
    xs: 12,
    sm: 14,
    base: 16,
    md: 18,
    lg: 20,
    xl: 24,
    '2xl': 30,
    '3xl': 36,
    '4xl': 48,
    '5xl': 60,
  },
  
  // Line heights
  lineHeights: {
    tight: 1.1,
    snug: 1.25,
    normal: 1.5,
    relaxed: 1.7,
  },
  
  // Font weights
  weights: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
    black: '900' as const,
  },
  
  // Letter spacing
  tracking: {
    tighter: -1,
    tight: -0.5,
    normal: 0,
    wide: 0.5,
    wider: 1,
  },
};

// Spacing system - More generous
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  '2xl': 32,
  '3xl': 40,
  '4xl': 48,
  '5xl': 64,
  '6xl': 80,
};

// Border radius - More organic, softer
export const BorderRadius = {
  none: 0,
  sm: 6,
  base: 12,
  md: 16,
  lg: 20,
  xl: 28,
  '2xl': 36,
  full: 9999,
};

// Shadows - Layered and soft
export const Shadows = {
  sm: Platform.select({
    ios: {
      shadowColor: '#2D2A26',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.04,
      shadowRadius: 4,
    },
    android: {
      elevation: 2,
    },
    default: {},
  }),
  base: Platform.select({
    ios: {
      shadowColor: '#2D2A26',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.06,
      shadowRadius: 8,
    },
    android: {
      elevation: 3,
    },
    default: {},
  }),
  md: Platform.select({
    ios: {
      shadowColor: '#2D2A26',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.08,
      shadowRadius: 16,
    },
    android: {
      elevation: 5,
    },
    default: {},
  }),
  lg: Platform.select({
    ios: {
      shadowColor: '#2D2A26',
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 0.1,
      shadowRadius: 24,
    },
    android: {
      elevation: 8,
    },
    default: {},
  }),
  glow: Platform.select({
    ios: {
      shadowColor: '#3D6B59',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.3,
      shadowRadius: 20,
    },
    android: {
      elevation: 6,
    },
    default: {},
  }),
};

// Touch targets - Extra generous for mental health context
export const TouchTargets = {
  minimum: 48,
  comfortable: 56,
  large: 64,
};

// Animation durations
export const Animations = {
  instant: 100,
  fast: 200,
  normal: 300,
  slow: 500,
  verySlow: 800,
};

// Z-index layers
export const ZIndex = {
  base: 0,
  dropdown: 10,
  sticky: 20,
  modal: 30,
  popover: 40,
  toast: 50,
  crisis: 100,
};

// Crisis-specific styling
export const CrisisTheme = {
  backgroundColor: '#C94C4C',
  backgroundColorDark: '#8B3535',
  textColor: '#FFFFFF',
  buttonBackground: '#FFFFFF',
  buttonText: '#C94C4C',
  iconColor: '#FFFFFF',
  borderColor: '#E76F6F',
};

// Severity levels
export const SeverityColors = {
  mild: {
    background: '#E3F0E9',
    text: '#2D5441',
    accent: '#5B9A7D',
  },
  moderate: {
    background: '#FBF3EA',
    text: '#6B5233',
    accent: '#D4A574',
  },
  severe: {
    background: '#FAE8E2',
    text: '#7A3D2D',
    accent: '#E07A5F',
  },
  crisis: {
    background: '#FAE8E8',
    text: '#6B2D2D',
    accent: '#C94C4C',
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
    sans: "'DM Sans', system-ui, -apple-system, sans-serif",
    serif: "'Lora', Georgia, serif",
    rounded: "'DM Sans', system-ui, sans-serif",
    mono: "'JetBrains Mono', Menlo, monospace",
  },
});

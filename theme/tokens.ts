export type ThemeMode = 'dark' | 'light';

export interface AppTheme {
  mode: ThemeMode;
  colors: {
    background: string;
    backgroundSecondary: string;
    surface: string;
    surfaceElevated: string;
    glass: string;
    glassBorder: string;
    specularHighlight: string;
    ambientCyan: string;
    ambientEmerald: string;
    gridLine: string;
    primary: string;
    primarySoft: string;
    secondary: string;
    secondarySoft: string;
    accentViolet: string;
    accentAmber: string;
    accentEmerald: string;
    accentRose: string;
    accentBlue: string;
    text: string;
    textSecondary: string;
    textMuted: string;
    border: string;
    tabBar: string;
    tabBarBorder: string;
    success: string;
    warning: string;
    error: string;
  };
  spacing: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    xxl: number;
  };
  radius: {
    sm: number;
    md: number;
    lg: number;
    xl: number;
    full: number;
  };
  typography: {
    display: { fontSize: number; lineHeight: number; fontWeight: '700'; letterSpacing: number };
    h1: { fontSize: number; lineHeight: number; fontWeight: '700'; letterSpacing: number };
    h2: { fontSize: number; lineHeight: number; fontWeight: '700'; letterSpacing: number };
    h3: { fontSize: number; lineHeight: number; fontWeight: '600'; letterSpacing: number };
    body: { fontSize: number; lineHeight: number; fontWeight: '400' };
    bodyMedium: { fontSize: number; lineHeight: number; fontWeight: '500' };
    caption: { fontSize: number; lineHeight: number; fontWeight: '500' };
    label: { fontSize: number; lineHeight: number; fontWeight: '600'; letterSpacing: number };
    eyebrow: { fontSize: number; lineHeight: number; fontWeight: '700'; letterSpacing: number };
    mono: { fontSize: number; lineHeight: number; fontFamily: 'SpaceMono' };
  };
}

const sharedMetrics = {
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 20,
    xl: 24,
    xxl: 32,
  },
  radius: {
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
    full: 999,
  },
  typography: {
    display: { fontSize: 26, lineHeight: 32, fontWeight: '700' as const, letterSpacing: -0.6 },
    h1: { fontSize: 22, lineHeight: 28, fontWeight: '700' as const, letterSpacing: -0.4 },
    h2: { fontSize: 18, lineHeight: 24, fontWeight: '700' as const, letterSpacing: -0.3 },
    h3: { fontSize: 15.5, lineHeight: 21, fontWeight: '600' as const, letterSpacing: -0.15 },
    body: { fontSize: 14.5, lineHeight: 21, fontWeight: '400' as const },
    bodyMedium: { fontSize: 14.5, lineHeight: 21, fontWeight: '500' as const },
    caption: { fontSize: 12.5, lineHeight: 17.5, fontWeight: '500' as const },
    label: { fontSize: 11.5, lineHeight: 15, fontWeight: '600' as const, letterSpacing: 0.2 },
    eyebrow: { fontSize: 10.5, lineHeight: 14, fontWeight: '700' as const, letterSpacing: 1.1 },
    mono: { fontSize: 12.5, lineHeight: 17, fontFamily: 'SpaceMono' as const },
  },
};

export const darkTheme: AppTheme = {
  mode: 'dark',
  colors: {
    background: '#04070F',
    backgroundSecondary: '#080E1A',
    surface: '#0B1322',
    surfaceElevated: '#111C31',
    glass: 'rgba(11, 19, 34, 0.78)',
    glassBorder: 'rgba(148, 163, 184, 0.16)',
    specularHighlight: 'rgba(248, 250, 252, 0.09)',
    ambientCyan: 'rgba(34, 211, 238, 0.08)',
    ambientEmerald: 'rgba(16, 185, 129, 0.065)',
    gridLine: 'rgba(148, 163, 184, 0.04)',
    primary: '#22D3EE',
    primarySoft: 'rgba(34, 211, 238, 0.12)',
    secondary: '#10B981',
    secondarySoft: 'rgba(16, 185, 129, 0.12)',
    accentViolet: '#A78BFA',
    accentAmber: '#F59E0B',
    accentEmerald: '#34D399',
    accentRose: '#FB7185',
    accentBlue: '#60A5FA',
    text: '#F1F5F9',
    textSecondary: '#94A3B8',
    textMuted: '#64748B',
    border: 'rgba(148, 163, 184, 0.12)',
    tabBar: 'rgba(7, 11, 21, 0.96)',
    tabBarBorder: 'rgba(148, 163, 184, 0.14)',
    success: '#10B981',
    warning: '#F59E0B',
    error: '#F43F5E',
  },
  ...sharedMetrics,
};

export const lightTheme: AppTheme = {
  mode: 'light',
  colors: {
    background: '#F1F5F9',
    backgroundSecondary: '#E2E8F0',
    surface: '#FFFFFF',
    surfaceElevated: '#F8FAFC',
    glass: 'rgba(255, 255, 255, 0.88)',
    glassBorder: 'rgba(15, 23, 42, 0.11)',
    specularHighlight: 'rgba(255, 255, 255, 0.9)',
    ambientCyan: 'rgba(8, 145, 178, 0.07)',
    ambientEmerald: 'rgba(5, 150, 105, 0.06)',
    gridLine: 'rgba(15, 23, 42, 0.035)',
    primary: '#0891B2',
    primarySoft: 'rgba(8, 145, 178, 0.10)',
    secondary: '#059669',
    secondarySoft: 'rgba(5, 150, 105, 0.10)',
    accentViolet: '#7C3AED',
    accentAmber: '#D97706',
    accentEmerald: '#059669',
    accentRose: '#E11D48',
    accentBlue: '#2563EB',
    text: '#0F172A',
    textSecondary: '#475569',
    textMuted: '#64748B',
    border: 'rgba(15, 23, 42, 0.09)',
    tabBar: 'rgba(255, 255, 255, 0.96)',
    tabBarBorder: 'rgba(15, 23, 42, 0.08)',
    success: '#059669',
    warning: '#D97706',
    error: '#E11D48',
  },
  ...sharedMetrics,
};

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
    display: { fontSize: number; lineHeight: number; fontWeight: '700' };
    h1: { fontSize: number; lineHeight: number; fontWeight: '700' };
    h2: { fontSize: number; lineHeight: number; fontWeight: '700' };
    h3: { fontSize: number; lineHeight: number; fontWeight: '600' };
    body: { fontSize: number; lineHeight: number; fontWeight: '400' };
    bodyMedium: { fontSize: number; lineHeight: number; fontWeight: '500' };
    caption: { fontSize: number; lineHeight: number; fontWeight: '500' };
    label: { fontSize: number; lineHeight: number; fontWeight: '600' };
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
    sm: 8,
    md: 14,
    lg: 20,
    xl: 24,
    full: 999,
  },
  typography: {
    display: { fontSize: 28, lineHeight: 34, fontWeight: '700' as const },
    h1: { fontSize: 24, lineHeight: 30, fontWeight: '700' as const },
    h2: { fontSize: 19, lineHeight: 25, fontWeight: '700' as const },
    h3: { fontSize: 16, lineHeight: 22, fontWeight: '600' as const },
    body: { fontSize: 15, lineHeight: 22, fontWeight: '400' as const },
    bodyMedium: { fontSize: 15, lineHeight: 22, fontWeight: '500' as const },
    caption: { fontSize: 13, lineHeight: 18, fontWeight: '500' as const },
    label: { fontSize: 12, lineHeight: 16, fontWeight: '600' as const },
  },
};

export const darkTheme: AppTheme = {
  mode: 'dark',
  colors: {
    background: '#060B18',
    backgroundSecondary: '#0A1224',
    surface: '#0D162B',
    surfaceElevated: '#13203C',
    glass: 'rgba(16, 29, 58, 0.74)',
    glassBorder: 'rgba(56, 189, 248, 0.18)',
    primary: '#22D3EE',
    primarySoft: 'rgba(34, 211, 238, 0.14)',
    secondary: '#2DD4BF',
    secondarySoft: 'rgba(45, 212, 191, 0.14)',
    accentViolet: '#A78BFA',
    accentAmber: '#FBBF24',
    accentEmerald: '#34D399',
    accentRose: '#FB7185',
    accentBlue: '#60A5FA',
    text: '#F8FAFC',
    textSecondary: '#94A3B8',
    textMuted: '#64748B',
    border: 'rgba(148, 163, 184, 0.14)',
    tabBar: '#091122',
    tabBarBorder: 'rgba(56, 189, 248, 0.16)',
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
    glassBorder: 'rgba(8, 145, 178, 0.22)',
    primary: '#0891B2',
    primarySoft: 'rgba(8, 145, 178, 0.10)',
    secondary: '#0D9488',
    secondarySoft: 'rgba(13, 148, 136, 0.10)',
    accentViolet: '#7C3AED',
    accentAmber: '#D97706',
    accentEmerald: '#059669',
    accentRose: '#E11D48',
    accentBlue: '#2563EB',
    text: '#0F172A',
    textSecondary: '#475569',
    textMuted: '#64748B',
    border: 'rgba(15, 23, 42, 0.10)',
    tabBar: '#FFFFFF',
    tabBarBorder: 'rgba(15, 23, 42, 0.08)',
    success: '#059669',
    warning: '#D97706',
    error: '#E11D48',
  },
  ...sharedMetrics,
};

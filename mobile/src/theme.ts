import { Platform } from 'react-native';

// Light, warm, product-grade palette. Saffron is the action colour; violet is reserved for Veda (AI).
export const C = {
  bg: '#FAF8F5',
  surface: '#FFFFFF',
  surfaceAlt: '#F4F1EC',
  ink: '#1B1A26',
  inkSoft: '#4A4858',
  muted: '#86838F',
  faint: '#B9B5C0',
  line: '#ECE8E1',
  lineSoft: '#F3F0EB',

  primary: '#E5650B',
  primaryDeep: '#B94E05',
  primarySoft: '#FFF1E5',
  primaryLine: '#FADCC2',

  gold: '#F2A516',
  goldDeep: '#B07006',
  goldSoft: '#FEF4DE',

  violet: '#5A4BDA',
  violetDeep: '#3F32B5',
  violetSoft: '#F0EEFD',

  success: '#12945F',
  successSoft: '#E4F5EC',
  danger: '#D6453D',
  dangerSoft: '#FCEBE9',
  blue: '#2F6FDB',
  blueSoft: '#E9F0FD',
  pink: '#C2477E',
  pinkSoft: '#FCEAF2',
  teal: '#0E8A87',
  tealSoft: '#E2F4F3',

  // Legacy names (onboarding keeps its night look).
  midnight: '#15113A',
  midnight2: '#2B2370',
  white: '#FFFFFF',
};

export const F = {
  serif: 'Fraunces_600SemiBold',
  serifMed: 'Fraunces_500Medium',
  sans: 'Inter_400Regular',
  sansMed: 'Inter_500Medium',
  sansSemi: 'Inter_600SemiBold',
  sansBold: 'Inter_700Bold',
};

export const R = { xs: 8, sm: 12, md: 16, lg: 20, xl: 26, pill: 999 };

export const shadow = Platform.select({
  ios: { shadowColor: '#1B1A26', shadowOpacity: 0.08, shadowRadius: 18, shadowOffset: { width: 0, height: 8 } },
  android: { elevation: 4, shadowColor: '#1B1A26' },
  default: { boxShadow: '0 8px 24px rgba(27,26,38,0.08)' },
}) as object;

export const shadowSoft = Platform.select({
  ios: { shadowColor: '#1B1A26', shadowOpacity: 0.05, shadowRadius: 10, shadowOffset: { width: 0, height: 3 } },
  android: { elevation: 1.5, shadowColor: '#1B1A26' },
  default: { boxShadow: '0 3px 12px rgba(27,26,38,0.05)' },
}) as object;

export const GRADIENTS = {
  night: ['#1B1650', '#15113A', '#0E0B26'] as const,
  saffron: ['#F58A2E', '#E5650B'] as const,
  scrim: ['rgba(15,12,30,0)', 'rgba(15,12,30,0.35)', 'rgba(15,12,30,0.82)'] as const,
  veda: ['#F3F1FF', '#ECE8FF'] as const,
  warm: ['#FFF6EC', '#FFEBD8'] as const,
};

/** Largest system font scale we honour. Bigger OS font sizes would break fixed-height rows and buttons. */
export const FS = 1.2;

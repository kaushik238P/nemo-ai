/**
 * Nemo AI — Color Palette & Semantic Color Tokens
 * Design direction: Warm off-white canvas, deep navy typography,
 * teal/mint primary accents, soft lavender secondary accents.
 */

export const palette = {
  // Neutrals (Warm Off-White + Deep Navy)
  warmWhite: '#FBF9F5',
  creamSurface: '#F5F1E9',
  pureWhite: '#FFFFFF',
  sandBorder: '#E9E3D8',
  hairline: '#EFEAE0',

  navy950: '#0A162B',
  navy900: '#0F1F3D',
  navy800: '#1B2E52',
  navy700: '#2E4062',
  navy600: '#465672',
  navy500: '#64738E',
  navy400: '#8592AA',
  navy300: '#B0B9CA',
  navy200: '#D4DAE6',
  navy100: '#EAEEF5',

  // Primary — Teal & Mint
  teal700: '#0B7269',
  teal600: '#0D9488',
  teal500: '#14B8A6',
  teal400: '#2DD4BF',
  mint400: '#34D399',
  mint300: '#6EE7B7',
  mint100: '#D7F5EC',
  mint50: '#ECFBF6',

  // Secondary — Soft Lavender
  lavender700: '#5E4FD4',
  lavender600: '#7364E6',
  lavender500: '#8B7EF0',
  lavender300: '#C4BCF9',
  lavender100: '#ECE9FD',
  lavender50: '#F5F3FE',

  // Semantic
  success600: '#059669',
  success100: '#D1FAE5',
  warning600: '#D97706',
  warning100: '#FEF3C7',
  warning50: '#FFFBEB',
  danger600: '#DC2626',
  danger500: '#EF4444',
  danger100: '#FEE2E2',
  danger50: '#FEF2F2',
  info600: '#2563EB',
  info100: '#DBEAFE',
} as const;

export const colors = {
  // Surfaces
  background: palette.warmWhite,
  surface: palette.pureWhite,
  surfaceMuted: palette.creamSurface,
  surfaceNavy: palette.navy900,
  surfaceTeal: palette.mint50,
  surfaceLavender: palette.lavender50,

  // Borders
  border: palette.sandBorder,
  borderSubtle: palette.hairline,
  borderFocus: palette.teal600,
  borderDanger: palette.danger500,

  // Typography
  textPrimary: palette.navy900,
  textSecondary: palette.navy600,
  textMuted: palette.navy400,
  textInverse: palette.pureWhite,
  textInverseMuted: 'rgba(255, 255, 255, 0.72)',

  // Brand Accents
  primary: palette.teal600,
  primaryPressed: palette.teal700,
  primaryLight: palette.teal400,
  primarySoft: palette.mint50,
  primaryMuted: palette.mint100,

  mint: palette.mint400,
  mintSoft: palette.mint50,

  lavender: palette.lavender600,
  lavenderLight: palette.lavender500,
  lavenderSoft: palette.lavender50,
  lavenderMuted: palette.lavender100,

  navy: palette.navy900,
  navySoft: palette.navy100,

  // Status
  success: palette.success600,
  successSoft: palette.success100,
  warning: palette.warning600,
  warningSoft: palette.warning100,
  warningBg: palette.warning50,
  danger: palette.danger600,
  dangerSoft: palette.danger100,
  dangerBg: palette.danger50,
  info: palette.info600,
  infoSoft: palette.info100,

  // Financial Semantics
  income: palette.success600,
  incomeSoft: palette.mint50,
  expense: palette.navy900,
  expenseAlert: palette.danger600,
  savings: palette.teal600,
  unallocated: palette.lavender600,

  // Utility
  overlay: 'rgba(10, 22, 43, 0.42)',
  transparent: 'transparent',
  white: palette.pureWhite,
} as const;

export type Colors = typeof colors;

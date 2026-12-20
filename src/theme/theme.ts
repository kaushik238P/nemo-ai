import { colors, palette } from './colors';
import { shadows } from './shadows';
import { layout, radii, spacing } from './spacing';
import { componentTokens } from './tokens';
import { fontFamilies, typography } from './typography';

export const theme = {
  palette,
  colors,
  fontFamilies,
  typography,
  spacing,
  radii,
  layout,
  shadows,
  components: componentTokens,
} as const;

export type AppTheme = typeof theme;

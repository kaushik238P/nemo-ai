import React, { createContext, useContext } from 'react';
import { AppTheme, theme } from './theme';

const ThemeContext = createContext<AppTheme>(theme);

export interface ThemeProviderProps {
  value?: AppTheme;
  children: React.ReactNode;
}

export function ThemeProvider({ value = theme, children }: ThemeProviderProps) {
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): AppTheme {
  return useContext(ThemeContext);
}

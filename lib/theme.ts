/**
 * CENTRALIZED THEME CONFIGURATION
 * 
 * To change the entire website's color scheme:
 * 1. Update the colors object below
 * 2. Restart the dev server (npm run dev)
 * 
 * All components will automatically use these colors.
 */

export const theme = {
  colors: {
    // Primary color (main brand color)
    primary: {
      main: '#555b6e',      // Blue Slate
      light: '#89b0ae',     // Muted Teal
      lighter: '#bee3db',   // Frozen Water
      dark: '#3d4251',      // Darker Blue Slate
    },
    
    // Secondary/Accent colors
    secondary: {
      main: '#ffd6ba',      // Peach Fuzz
      light: '#ffcba4',
      dark: '#f5a870',
    },
    
    // Background colors
    background: {
      main: '#faf9f9',      // Bright Snow
      secondary: '#bee3db', // Frozen Water
      accent: '#89b0ae',    // Muted Teal
    },
    
    // Text colors
    text: {
      primary: '#555b6e',   // Blue Slate
      secondary: '#3d4251',
      light: '#6a7280',
      muted: '#9ca3af',
    },
    
    // Utility colors
    success: '#10b981',
    error: '#ef4444',
    warning: '#f59e0b',
    info: '#3b82f6',
  },
  
  // Named colors for easy reference
  named: {
    blueSlate: '#555b6e',
    mutedTeal: '#89b0ae',
    frozenWater: '#bee3db',
    brightSnow: '#faf9f9',
    peachFuzz: '#ffd6ba',
  },
} as const

// Export color utilities
export const getColor = (path: string): string => {
  const keys = path.split('.')
  let value: any = theme.colors
  
  for (const key of keys) {
    value = value[key]
    if (!value) return '#000000'
  }
  
  return value
}

// CSS variable generator for use in components
export const cssVars = {
  '--color-primary': theme.colors.primary.main,
  '--color-primary-light': theme.colors.primary.light,
  '--color-primary-lighter': theme.colors.primary.lighter,
  '--color-secondary': theme.colors.secondary.main,
  '--color-bg-main': theme.colors.background.main,
  '--color-bg-secondary': theme.colors.background.secondary,
  '--color-text': theme.colors.text.primary,
} as const

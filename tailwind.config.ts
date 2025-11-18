import type { Config } from 'tailwindcss'

/**
 * THEME CONFIGURATION
 * 
 * To change website colors:
 * 1. Update colors in lib/theme.ts
 * 2. Colors here will auto-sync
 * 
 * Current theme: Earthy Tones
 * - Blue Slate (#555b6e) - Primary
 * - Muted Teal (#89b0ae) - Accent
 * - Frozen Water (#bee3db) - Light accent
 * - Bright Snow (#faf9f9) - Background
 * - Peach Fuzz (#ffd6ba) - Warm accent
 */

// Import theme colors (when needed for JS-based config)
const COLORS = {
  blueSlate: '#555b6e',
  mutedTeal: '#89b0ae',
  frozenWater: '#bee3db',
  brightSnow: '#faf9f9',
  peachFuzz: '#ffd6ba',
}

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Primary scale (Blue Slate based)
        primary: {
          50: COLORS.frozenWater,   // Lightest
          100: COLORS.mutedTeal,
          200: COLORS.mutedTeal,
          300: COLORS.mutedTeal,
          400: COLORS.blueSlate,
          500: COLORS.blueSlate,    // Main
          600: COLORS.blueSlate,
          700: '#3d4251',           // Darker
          800: '#2a2d37',
          900: '#1a1c23',
        },
        // Secondary scale (Peach based)
        secondary: {
          50: COLORS.brightSnow,
          100: COLORS.peachFuzz,
          200: COLORS.peachFuzz,
          300: COLORS.peachFuzz,
          400: '#ffcba4',
          500: '#ffc08e',
          600: '#f5a870',
          700: '#e09060',
          800: '#cc7850',
          900: '#b86040',
        },
        // Accent scale (Teal based)
        accent: {
          50: COLORS.frozenWater,
          100: COLORS.frozenWater,
          200: COLORS.mutedTeal,
          300: COLORS.mutedTeal,
          400: COLORS.mutedTeal,
          500: COLORS.mutedTeal,    // Main
          600: '#6a8f8d',
          700: '#547372',
          800: '#3e5756',
          900: '#2a3c3b',
        },
        // Named colors for easy use (RECOMMENDED)
        earth: {
          slate: COLORS.blueSlate,
          teal: COLORS.mutedTeal,
          water: COLORS.frozenWater,
          snow: COLORS.brightSnow,
          peach: COLORS.peachFuzz,
        },
      },
    },
  },
  plugins: [],
}
export default config

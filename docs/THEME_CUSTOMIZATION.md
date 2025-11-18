# Theme Customization Guide

## Quick Color Change (5 minutes)

### Option 1: Simple Hex Code Update

Edit `tailwind.config.ts` - Change the `COLORS` object (lines 19-25):

```typescript
const COLORS = {
  blueSlate: '#YOUR_PRIMARY_COLOR',    // Main brand color
  mutedTeal: '#YOUR_ACCENT_COLOR',     // Links, highlights
  frozenWater: '#YOUR_LIGHT_COLOR',    // Backgrounds, borders
  brightSnow: '#YOUR_BG_COLOR',        // Page background
  peachFuzz: '#YOUR_WARM_COLOR',       // CTAs, accents
}
```

**That's it!** Restart dev server: `npm run dev`

---

## Current Color Scheme

**Earthy Tones Palette:**
- 🔵 **Blue Slate** `#555b6e` - Headers, buttons, text
- 🌊 **Muted Teal** `#89b0ae` - Links, prices, hover states
- 💧 **Frozen Water** `#bee3db` - Light sections, borders
- ☁️ **Bright Snow** `#faf9f9` - Page background
- 🍑 **Peach Fuzz** `#ffd6ba` - Warm accents, gradients

---

## Usage in Components

### Recommended: Use named colors

```tsx
// ✅ GOOD - Uses theme colors
<div className="bg-earth-snow text-earth-slate">
  <button className="bg-earth-slate hover:bg-earth-teal">Click</button>
</div>

// ❌ AVOID - Hardcoded colors
<div className="bg-white text-gray-900">
  <button className="bg-blue-500">Click</button>
</div>
```

### Available Color Classes

**Background:**
- `bg-earth-snow` - Page background
- `bg-earth-water` - Light sections
- `bg-earth-teal` - Accent backgrounds
- `bg-earth-slate` - Dark sections
- `bg-earth-peach` - Warm highlights

**Text:**
- `text-earth-slate` - Primary text
- `text-earth-teal` - Accent text, prices
- `text-gray-700` - Secondary text

**Borders:**
- `border-earth-water` - Light borders
- `border-earth-teal` - Accent borders
- `border-earth-slate` - Strong borders

**Hover States:**
- `hover:bg-earth-teal`
- `hover:text-earth-slate`
- `hover:border-earth-water`

---

## Example: Changing to Purple Theme

```typescript
// In tailwind.config.ts
const COLORS = {
  blueSlate: '#6B46C1',    // Purple
  mutedTeal: '#9F7AEA',    // Light purple
  frozenWater: '#E9D8FD',  // Very light purple
  brightSnow: '#FAF5FF',   // Purple-tinted white
  peachFuzz: '#FBB6CE',    // Pink accent
}
```

Save and refresh browser - done! 🎨

---

## Example: Changing to Green Theme

```typescript
const COLORS = {
  blueSlate: '#065F46',    // Forest green
  mutedTeal: '#10B981',    // Emerald
  frozenWater: '#D1FAE5',  // Light green
  brightSnow: '#F0FDF4',   // Green-tinted white
  peachFuzz: '#FCD34D',    // Yellow accent
}
```

---

## Advanced: Full Color System

Edit `lib/theme.ts` for programmatic access:

```typescript
export const theme = {
  colors: {
    primary: {
      main: '#555b6e',
      light: '#89b0ae',
      lighter: '#bee3db',
    },
    // ... etc
  }
}
```

Use in React components:
```tsx
import { theme } from '@/lib/theme'

<div style={{ color: theme.colors.primary.main }}>
```

---

## Testing Color Changes

1. Update colors in `tailwind.config.ts`
2. Restart: `npm run dev`
3. Hard refresh browser: `Cmd + Shift + R` (Mac) or `Ctrl + Shift + R` (Windows)
4. Check homepage, shop pages, buttons

---

## Color Psychology Guide

**For luxury brands:** Deep purples, golds, blacks
**For eco/natural:** Greens, browns, earth tones (current)
**For modern tech:** Blues, cyans, grays
**For vibrant/youth:** Bright pinks, oranges, yellows
**For professional:** Navy, charcoal, white

---

## Rollback to Previous Colors

Check git history:
```bash
git log --oneline tailwind.config.ts
git checkout <commit-hash> tailwind.config.ts
```

Or use these popular themes:

### Rose Gold Theme
```typescript
const COLORS = {
  blueSlate: '#9D174D',
  mutedTeal: '#DB2777',
  frozenWater: '#FCE7F3',
  brightSnow: '#FFF1F2',
  peachFuzz: '#F9A8D4',
}
```

### Ocean Blue Theme
```typescript
const COLORS = {
  blueSlate: '#1E40AF',
  mutedTeal: '#3B82F6',
  frozenWater: '#DBEAFE',
  brightSnow: '#EFF6FF',
  peachFuzz: '#60A5FA',
}
```

---

## Need Help?

Color scheme not updating? Check:
1. ✅ Saved `tailwind.config.ts`
2. ✅ Restarted dev server
3. ✅ Hard refreshed browser (clear cache)
4. ✅ No TypeScript errors: `npm run build`

Still stuck? Review files using `earth-*` classes:
```bash
grep -r "earth-" app/ components/
```

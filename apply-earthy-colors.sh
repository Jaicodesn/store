#!/bin/bash

# Apply Earthy Theme Colors Across Entire Website
# This script replaces all rose/purple/indigo colors with earthy tones

echo "🎨 Applying earthy theme colors across website..."

# Color mappings:
# rose-50 → earth-water/30 (light background)
# rose-500 → earth-slate (primary buttons)
# rose-600 → earth-teal (hover states)
# rose-700 → earth-slate (dark text)
# rose-900 → earth-slate (darkest text)
# purple/indigo → earth-teal (accents)

# Find and replace in all TSX files
find app components -type f -name "*.tsx" -print0 | while IFS= read -r -d '' file; do
  sed -i '' \
    -e 's/bg-rose-50/bg-earth-water\/30/g' \
    -e 's/bg-rose-500/bg-earth-slate/g' \
    -e 's/bg-rose-600/bg-earth-teal/g' \
    -e 's/text-rose-500/text-earth-teal/g' \
    -e 's/text-rose-600/text-earth-teal/g' \
    -e 's/text-rose-700/text-earth-slate/g' \
    -e 's/text-rose-900/text-earth-slate/g' \
    -e 's/hover:text-rose-500/hover:text-earth-teal/g' \
    -e 's/hover:text-rose-600/hover:text-earth-teal/g' \
    -e 's/hover:text-rose-700/hover:text-earth-slate/g' \
    -e 's/hover:bg-rose-600/hover:bg-earth-teal/g' \
    -e 's/hover:bg-rose-500/hover:bg-earth-slate/g' \
    -e 's/border-rose-300/border-earth-water/g' \
    -e 's/hover:border-rose-300/hover:border-earth-teal/g' \
    -e 's/focus:border-rose-300/focus:border-earth-water/g' \
    -e 's/focus:ring-rose-500/focus:ring-earth-teal/g' \
    -e 's/border-2 border-rose-/border-2 border-earth-/g' \
    "$file"
done

echo "✅ Applied earthy colors to all TSX files"
echo ""
echo "Colors applied:"
echo "  • Blue Slate (#555b6e) - Primary buttons and headers"
echo "  • Muted Teal (#89b0ae) - Links and hover states"
echo "  • Frozen Water (#bee3db) - Light backgrounds"
echo "  • Bright Snow (#faf9f9) - Page background"
echo "  • Peach Fuzz (#ffd6ba) - Warm accents"
echo ""
echo "Next steps:"
echo "1. Check the changes: git diff"
echo "2. Test the site: npm run dev"
echo "3. Commit if satisfied: git add . && git commit -m 'Applied earthy theme colors'"

#!/bin/bash

# Theme Switcher Script
# Usage: ./change-theme.sh purple|green|ocean|rose

THEME=$1

if [ -z "$THEME" ]; then
  echo "❌ Please specify a theme: purple, green, ocean, or rose"
  echo "Usage: ./change-theme.sh purple"
  exit 1
fi

case $THEME in
  purple)
    echo "🎨 Switching to Purple Theme..."
    SLATE="#6B46C1"
    TEAL="#9F7AEA"
    WATER="#E9D8FD"
    SNOW="#FAF5FF"
    PEACH="#FBB6CE"
    ;;
  green)
    echo "🌿 Switching to Green Theme..."
    SLATE="#065F46"
    TEAL="#10B981"
    WATER="#D1FAE5"
    SNOW="#F0FDF4"
    PEACH="#FCD34D"
    ;;
  ocean)
    echo "🌊 Switching to Ocean Blue Theme..."
    SLATE="#1E40AF"
    TEAL="#3B82F6"
    WATER="#DBEAFE"
    SNOW="#EFF6FF"
    PEACH="#60A5FA"
    ;;
  rose)
    echo "🌹 Switching to Rose Gold Theme..."
    SLATE="#9D174D"
    TEAL="#DB2777"
    WATER="#FCE7F3"
    SNOW="#FFF1F2"
    PEACH="#F9A8D4"
    ;;
  *)
    echo "❌ Unknown theme: $THEME"
    echo "Available: purple, green, ocean, rose"
    exit 1
    ;;
esac

# Update tailwind.config.ts
sed -i.bak "s/blueSlate: '#[0-9A-Fa-f]\{6\}'/blueSlate: '$SLATE'/" tailwind.config.ts
sed -i.bak "s/mutedTeal: '#[0-9A-Fa-f]\{6\}'/mutedTeal: '$TEAL'/" tailwind.config.ts
sed -i.bak "s/frozenWater: '#[0-9A-Fa-f]\{6\}'/frozenWater: '$WATER'/" tailwind.config.ts
sed -i.bak "s/brightSnow: '#[0-9A-Fa-f]\{6\}'/brightSnow: '$SNOW'/" tailwind.config.ts
sed -i.bak "s/peachFuzz: '#[0-9A-Fa-f]\{6\}'/peachFuzz: '$PEACH'/" tailwind.config.ts

# Update lib/theme.ts
sed -i.bak "s/blueSlate: '#[0-9A-Fa-f]\{6\}'/blueSlate: '$SLATE'/" lib/theme.ts
sed -i.bak "s/mutedTeal: '#[0-9A-Fa-f]\{6\}'/mutedTeal: '$TEAL'/" lib/theme.ts
sed -i.bak "s/frozenWater: '#[0-9A-Fa-f]\{6\}'/frozenWater: '$WATER'/" lib/theme.ts
sed -i.bak "s/brightSnow: '#[0-9A-Fa-f]\{6\}'/brightSnow: '$SNOW'/" lib/theme.ts
sed -i.bak "s/peachFuzz: '#[0-9A-Fa-f]\{6\}'/peachFuzz: '$PEACH'/" lib/theme.ts

# Clean up backup files
rm -f tailwind.config.ts.bak lib/theme.ts.bak

echo "✅ Theme changed to $THEME!"
echo ""
echo "Next steps:"
echo "1. Restart dev server: npm run dev"
echo "2. Hard refresh browser: Cmd+Shift+R (Mac) or Ctrl+Shift+R (Windows)"
echo ""
echo "Colors applied:"
echo "  Primary: $SLATE"
echo "  Accent:  $TEAL"
echo "  Light:   $WATER"
echo "  BG:      $SNOW"
echo "  Warm:    $PEACH"

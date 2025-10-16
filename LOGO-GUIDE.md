# Lojis Logo Design Guide

## Brand Story

**Lojis✅** is a clever wordplay on "Lojistik" (Logistics in Turkish):

- **Lojis** = "Logis" (logistics)
- **✅** = "Tik" (checkmark/correct in Turkish)
- Combined: "Lojis**tik**" → "Lojis✅"

The checkmark represents:

- ✅ Verified carriers
- ✅ Completed deliveries
- ✅ Trusted service
- ✅ Approval/correctness

## Logo Variants

### 1. **Primary Logo** (`<Logo />`)

- Full size for headers and hero sections
- Text: 2xl (24px) with gradient (primary → primary-hover)
- Checkmark: 28px with sky blue gradient
- Use case: Main navigation, hero sections

### 2. **Compact Logo** (`<LogoCompact />`)

- Smaller version for footers and tight spaces
- Text: xl (20px) with gradient
- Checkmark: 24px with sky blue gradient
- Use case: Footer, mobile navigation, sidebars

### 3. **Icon Only** (`<LogoIcon />`)

- Just the checkmark for favicon/app icons
- 24px square (customizable)
- Use case: Favicons, app icons, social media avatars

## Design Features

### Gradient Text

- Uses Tailwind's `bg-gradient-to-r from-primary to-primary-hover`
- Creates subtle depth and premium feel
- Colors: `#1E40AF` → `#1D4ED8`

### Gradient Checkmark

- Linear gradient from sky-500 to sky-600
- Colors: `#0EA5E9` → `#0284C7`
- Rounded corners (rx="5") for modern look
- White stroke with 2.8px thickness
- Round line caps and joins for smooth appearance

### Technical Details

- SVG-based for perfect scaling
- Inline gradients with unique IDs per variant
- Accessible (aria-hidden on decorative elements)
- No external dependencies (pure CSS + SVG)

## Usage Examples

```tsx
import { Logo, LogoCompact, LogoIcon } from "@/components/Logo"

// Header
<Logo />

// Footer
<LogoCompact />

// Favicon
<LogoIcon className="w-8 h-8" />
```

## Color Palette

### Text Gradient

- Start: `#1E40AF` (Blue 700 - primary)
- End: `#1D4ED8` (Blue 600 - primary-hover)

### Checkmark Gradient

- Start: `#0EA5E9` (Sky 500 - accent)
- End: `#0284C7` (Sky 600)

### Background

- Checkmark fill: Gradient (defined above)
- Stroke: Pure white (`#FFFFFF`)

## Spacing & Alignment

- Gap between text and icon: 4px (gap-1)
- Vertical alignment: center
- Optical adjustment: -2px margin on icon for perfect visual balance

## Brand Voice

The logo communicates:

- **Modern**: Gradient effects, clean SVG design
- **Trustworthy**: Checkmark symbolizes verification
- **Professional**: Corporate blue palette
- **Approachable**: Rounded corners, friendly spacing

## File Locations

- Component: `components/Logo.tsx`
- Used in: `components/Header.tsx`, `components/Footer.tsx`
- Configured in: `app/layout.tsx` (metadata)

## Future Enhancements

Consider adding:

- Animated version (checkmark drawing animation)
- Dark mode variant
- Monochrome version for print
- Large format (for hero/marketing materials)

---

**The "Lojis✅" logo successfully merges the brand name with the Turkish word for "correct" (tik), creating a memorable and meaningful brand identity.**

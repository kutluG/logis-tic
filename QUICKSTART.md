# Lojistik Landing Page - Quick Start Guide

## 📦 Installation Steps

### 1. Navigate to the project directory

```powershell
cd "c:\Users\kutlu\OneDrive\Desktop\logistic"
```

### 2. Install all dependencies

```powershell
npm install
```

This will install:

- Next.js 14.2.3
- React 18.3.1
- TypeScript 5
- Tailwind CSS 3.4.1
- Framer Motion 11.2.6
- Radix UI components (@radix-ui/react-accordion, @radix-ui/react-tabs, @radix-ui/react-slot)
- lucide-react 0.379.0
- tailwindcss-animate 1.0.7
- Supporting utilities (clsx, tailwind-merge, class-variance-authority)

### 3. Run the development server

```powershell
npm run dev
```

### 4. Open in browser

Navigate to: **http://localhost:3000**

## 🚀 Available Scripts

- `npm run dev` - Start development server (port 3000)
- `npm run build` - Create production build
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## 📁 What Was Created

```
logistic/
├── app/
│   ├── layout.tsx          # Root layout with fonts & SEO
│   ├── page.tsx            # Main landing page
│   └── globals.css         # Global styles
├── components/
│   ├── ui/                 # shadcn/ui components
│   │   ├── accordion.tsx
│   │   ├── badge.tsx
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   └── tabs.tsx
│   ├── CTABand.tsx
│   ├── FAQ.tsx
│   ├── Features.tsx
│   ├── Footer.tsx
│   ├── Header.tsx
│   ├── Hero.tsx
│   ├── HowItWorks.tsx
│   ├── Pricing.tsx
│   ├── Testimonials.tsx
│   └── TrackingPreview.tsx
├── lib/
│   └── utils.ts            # Utility functions
├── public/
│   └── README.md           # Image placeholder info
├── .eslintrc.json
├── .gitignore
├── components.json         # shadcn/ui config
├── next.config.js
├── package.json
├── postcss.config.js
├── tailwind.config.ts
├── tsconfig.json
└── README.md
```

## ✨ Features Implemented

### Sections

- ✅ Sticky header with navigation
- ✅ Hero with shipper/carrier toggle
- ✅ How it works (3 steps)
- ✅ Feature cards (4 value props)
- ✅ Modes & capabilities
- ✅ Pricing table
- ✅ Tracking preview
- ✅ Testimonials & logos
- ✅ FAQ accordion
- ✅ CTA band
- ✅ Footer with links

### Technical Features

- ✅ Responsive design (360px - 1920px+)
- ✅ Framer Motion animations
- ✅ Accessible (WCAG 2.1 AA)
- ✅ SEO optimized (meta tags, Open Graph)
- ✅ TypeScript throughout
- ✅ Custom Tailwind theme
- ✅ Font optimization (Sora, Inter)

## 🎨 Customization

### Colors

Edit `tailwind.config.ts` to change:

- Primary color: `#1E40AF`
- Accent color: `#0EA5E9`
- Other brand colors

### Content

All content is in English. To change:

1. Edit component text directly
2. Or create a content file (JSON/TypeScript)

### Images

Replace placeholder URLs in components:

- Hero: `components/Hero.tsx`
- Features: `components/Features.tsx`
- Tracking: `components/TrackingPreview.tsx`
- Testimonials: `components/Testimonials.tsx`

## 🐛 Troubleshooting

### Port 3000 already in use

```powershell
npm run dev -- -p 3001
```

### Dependencies not installing

```powershell
# Clear cache and reinstall
rm -r node_modules
rm package-lock.json
npm install
```

### TypeScript errors in editor

These are expected until dependencies are installed. Run `npm install` first.

## 📱 Testing Responsive Design

Test at these breakpoints:

- Mobile: 360px, 375px, 414px
- Tablet: 768px, 1024px
- Desktop: 1280px, 1440px, 1920px

Use browser DevTools (F12) → Toggle Device Toolbar

## 🔥 Next Steps

1. **Install dependencies**: `npm install`
2. **Start dev server**: `npm run dev`
3. **View in browser**: http://localhost:3000
4. **Replace placeholder images** with real assets
5. **Customize colors** in `tailwind.config.ts`
6. **Add backend integration** when ready

## 📞 Need Help?

- Check README.md for detailed documentation
- Review component files for inline comments
- All images use placehold.co (will load automatically)

---

**Ready to go! Run `npm install` then `npm run dev`** 🚀

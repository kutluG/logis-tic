# Placeholder Images

This project uses `placehold.co` for placeholder images. In production, replace these with your actual assets:

## Required Images

1. **hero.jpg** (1440×720)
   - Hero section main image
   - Current: `https://placehold.co/1440x720/1E40AF/FFFFFF/png?text=Logistics+Dashboard`

2. **transport-modes.png** (960×600)
   - Modes & capabilities section
   - Current: `https://placehold.co/960x600/0EA5E9/FFFFFF/png?text=Transport+Modes`

3. **tracking-dashboard.png** (960×720)
   - Tracking preview section
   - Current: `https://placehold.co/960x720/F8FAFC/1E40AF/png?text=Tracking+Dashboard`

4. **og-image.png** (1200×630)
   - Open Graph/social media sharing
   - Current: `https://placehold.co/1200x630/1E40AF/FFFFFF/png?text=Lojistik`

5. **avatars/** (100×100 each)
   - Testimonial profile pictures
   - 3 images required

6. **logos/** (160×60 each)
   - Partner company logos
   - 5 images required
   - Should be grayscale-friendly

## Optimization Tips

- Use WebP format with fallback
- Optimize with tools like ImageOptim, Squoosh, or TinyPNG
- Ensure images are properly sized (no huge files)
- Add descriptive alt text in components
- Consider using Next.js Image Optimization API

## Note

All images are currently served via CDN (placehold.co) and will load correctly.
When replacing, place optimized images in this `/public` directory and update component imports.

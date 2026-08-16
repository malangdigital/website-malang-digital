# Visual Asset System — Home Implemented

Implemented the Home visual asset system without changing CMS/catalog data flow.

## Assets
- Hero: `assets/images/hero/home-hero.webp`
- Services: `assets/images/services/undangan-digital.webp`, `website-professional.webp`
- Features: `assets/images/features/*.svg`
- Process: `assets/images/process/*.svg`
- Decorative: `assets/images/decorative/testimonial-quote.svg`, `cta-ornament.svg`, `footer-botanical.svg`

## Integration
- `index.html` updated to use the visual assets.
- `assets/css/styles.css` contains scoped Home visual-asset styling.
- Portfolio/CMS rendering and GAS files were not modified.


## v5.1 Visual Refinement
- Hero artwork now preserves the full image instead of cropping it.
- Hero image uses a soft left-side fade so the artwork visually blends into the ivory background.
- Service cards now place the image on the right side of the text on desktop/tablet, with a stacked layout on small mobile screens.
- Service imagery retains the existing assets and CMS-independent structure.
- CTA restored to a two-sided layout: copy on the left and two action buttons on the right, with the ornament kept purely decorative in the background.
- CMS/catalog, portfolio rendering, GAS, order flow, and other pages remain untouched.

## V5.3 Unified Background Artwork
- Home hero artwork is now a right-side background layer of the full hero section.
- Home service cards keep one card structure; artwork is a right-side background layer, not a second grid.
- Invitation hero follows the same full-section background treatment.
- Invitation feature cards keep one-card layouts with artwork as a right-side background layer.
- `assets/images/undangan/features/google-maps.webp` uses the previously created Google Maps artwork.

# Valire Group — Design System

## Brand
- **Name:** Valire Group  
- **Tagline:** Beyond Ordinary  
- **Promise:** One group. Limitless possibilities. Enduring impact.

## Colors

| Token | Hex | Use |
| --- | --- | --- |
| Espresso | `#2b1b17` | Dark surfaces, inverse |
| Deep | `#1a0f0a` / `#120c09` | Dark theme background |
| Ivory / Cream | `#f7f4ef` / `#f3e9dc` | Light theme background |
| Soft cream | `#efe8de` | Soft section fills |
| Gold | `#9a6b35` / `#a67c4a` | Primary accent, CTAs |
| Gold light | `#c4924a` / `#e2b978` | Highlights on dark |
| Gold dark | `#7a5228` | Hover / depth |
| Text | `#1a120e` (light) / `#ffffff` (dark) | Primary copy |
| Muted | `#5a463c` (light) / `#cbb9a8` (dark) | Secondary copy |

### Theme modes
- **Light (default):** cream background, espresso text, gold accents  
- **Dark:** deep espresso background, ivory text, brighter gold accents  
- Toggle stored in `localStorage` as `valire-theme`

## Typography

| Role | Font | Weights | Notes |
| --- | --- | --- | --- |
| Display / Headings | **Cormorant Garamond** | 500–700 | Luxury serif; hero & section titles |
| UI / Body | **Outfit** | 400–700 | Modern sans for nav, buttons, paragraphs |

### Type rules
- Hero title: large Cormorant, solid white (no fade / no soft glow)
- Section labels: Outfit, uppercase, tracked, gold
- Buttons: Outfit bold, pill shape, solid gold or outlined ghost

## Logo & Favicons

| File | Purpose |
| --- | --- |
| `assets/logo-mark.png` | Primary V mark (transparent, upscaled) |
| `assets/logo-wordmark-dark.svg` | “VALIRE GROUP” for light backgrounds |
| `assets/logo-wordmark-light.svg` | “VALIRE GROUP” for dark backgrounds |
| `assets/favicon.ico` | Multi-size browser favicon |
| `assets/favicon-16.png` / `favicon-32.png` / `favicon-48.png` | PNG favicons |
| `assets/apple-touch-icon.png` | iOS home screen (180) |
| `assets/icon-192.png` / `icon-512.png` | PWA / Android icons |
| `site.webmanifest` | Web app manifest |
| `images/logo/v-logo.png` | Master logo source |
| `images/theme/brand-sheet-1.jpeg` | Theme identity sheet 1 |
| `images/theme/brand-sheet-2.jpeg` | Theme identity sheet 2 |

Nav lockup = **V mark + wordmark**.

## Imagery
- Mix of **African-led** team, fashion, tech, and city visuals in `images/people/` (generated + curated stock)
- Founders / couple portraits appear sparingly — site should read as a **group**, not a personal portfolio
- Photos: `object-fit: cover` + `object-position: center top` so faces are never cropped out
- Hero & CTA use dark overlays for white text contrast — text sits above imagery, never under a logo watermark
- Hero uses evening formal banner (`cta-evening.jpg`); bottom CTA uses team boardroom (`team-boardroom.jpg`)

## Layout patterns
- Centered hero with glass “Watch Our Story” control  
- Wave divider into icon feature cards  
- Image collage + checklist “about” block  
- Company cards with image header  
- Rounded CTA banner (no overlapping logo on headline)

## Motion
- Soft rise-in on hero blocks  
- Scroll reveal on sections  
- Card hover: slight lift (`translateY`)

## Do / Don’t
- **Do** keep high-contrast solid type  
- **Do** keep Valire gold/espresso (not blue/green template palettes)  
- **Don’t** place large V marks over headlines  
- **Don’t** use thin/faded `font-light` body copy on heroes  

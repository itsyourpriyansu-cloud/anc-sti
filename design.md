# Design System — AnySigns.ca (Refined Screenshot Theme)

This design system extracts the exact color palette from the reference screenshot, defines a complete tonal hue scale, sets **DM Sans** as the primary font for all headings, and incorporates the authentic **AG DESIGN** logo ("WE PRINT ON EVERYTHING").

---

## 🎨 Color Palette & Extracted Hue Scales

Colors extracted directly from the reference interface screenshot:

### 1. Primary Deep Navy Teal (Header & Dark Surfaces)
* **Base Color (`--navy-900`):** `#0B2B38` (Deep Oceanic Teal-Navy)

#### Hue Scale:
- `--navy-950`: `#061820` — Deepest shade, ultra-dark contrast text / dark section baselines
- `--navy-900`: `#0B2B38` — Primary header background & hero sidebar accent
- `--navy-800`: `#124256` — Elevated dark surfaces & dark card borders
- `--navy-700`: `#1A5A74` — Hover states on dark elements
- `--navy-600`: `#237393` — Muted secondary text on light surfaces
- `--navy-500`: `#2E8CB2` — Accent highlights & interactive active states
- `--navy-300`: `#74B8D4` — Secondary icon fills & subtle borders
- `--navy-100`: `#E6F2F7` — Light blue tint container background
- `--navy-50`: `#F2F8FA` — Subtle cool off-white page background

---

### 2. Primary Canadian Red (Brand Accent & Leaf Seal)
* **Base Color (`--red-700`):** `#CF2027` (Vibrant Canadian Red)

#### Hue Scale:
- `--red-900`: `#8B1116` — Deep crimson hover state
- `--red-700`: `#CF2027` — Primary button CTA & Canadian seal badge
- `--red-600`: `#E52E35` — Active button state & badge highlights
- `--red-100`: `#FCEBEB` — Light red notification & subtle tag surface
- `--red-50`: `#FDF4F4` — Delicate red hover background

---

### 3. Royal Indigo Deep Blue (Coroplast Hero Banner Accent)
* **Base Color (`--indigo-800`):** `#1A1C54` (Deep Royal Indigo)

#### Hue Scale:
- `--indigo-900`: `#12143E` — Deep indigo overlay
- `--indigo-800`: `#1A1C54` — Coroplast banner gradient base
- `--indigo-600`: `#313480` — Secondary display card accents
- `--indigo-100`: `#EDEDF8` — Soft indigo tint surface

---

### 4. Neutrals & Background Surfaces
- `--bg-main`: `#F7F8F9` — Soft neutral page background
- `--bg-surface`: `#EDEDED` — Muted light gray surface (from search bar background)
- `--bg-card`: `#FFFFFF` — Pure white card background
- `--border-color`: `#DCDFE3` — Subtle 1px structural borders
- `--text-primary`: `#0B2B38` — Near-black / deep navy primary text
- `--text-secondary`: `#4A5568` — Muted body text

---

## 🔤 Typography System

* **Primary Heading Font:** `DM Sans` (Google Fonts: 400, 500, 700, 800)
  - Applied to all headings (`h1`, `h2`, `h3`, `h4`, `h5`, `h6`), display titles, section titles, card titles, and button CTAs.
* **Body / UI Font:** `Inter` (Google Fonts: 400, 500, 600)
  - Applied to body text, list items, badges, and form controls.

### Type Scale Matrix:
| Level | Font Family | Size | Weight | Line Height | Letter Spacing |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Display Hero** | DM Sans | 4.5rem (72px) | 800 | 1.05 | -0.04em |
| **H2 Section** | DM Sans | 3.25rem (52px) | 700 | 1.1 | -0.03em |
| **H3 Category** | DM Sans | 1.75rem (28px) | 700 | 1.2 | -0.02em |
| **Body Large** | Inter | 1.25rem (20px) | 400 | 1.6 | normal |
| **Body Regular**| Inter | 1.00rem (16px) | 400 | 1.5 | normal |
| **Button CTA** | DM Sans | 0.95rem (15px) | 700 | 1.0 | 0.02em |

---

## 🛡️ AG DESIGN Brand Logo Integration

Incorporating the authentic brand logo layout from the second reference image:

```
AG DESIGN
SIGNS • PRINT • DESIGN
WE PRINT ON EVERYTHING
```

- High-contrast white typography on `#0B2B38` header background.
- Clean geometric logo icon + bold `AG DESIGN` wordmark + twin supporting taglines.

---

## 📐 Layout & Visual Consistency

- **Structure Preserved:** 100% of existing HTML structural sections, component order, responsive grid layout, and interactive modal/cart logic remain intact.
- **Pure Style Update:** Only CSS variable tokens, hue scales, typography font-families (`DM Sans`), and color mappings are updated.

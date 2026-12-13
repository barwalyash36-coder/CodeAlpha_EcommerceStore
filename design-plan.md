# Design Plan — CodeAlpha E-commerce Store

**References:** [PRD.md](./PRD.md) (v1.0) · [implementation-plan.md](./implementation-plan.md)  
**Brand Direction:** **ATELIER // CODEALPHA** — Independent Digital Retail Flagship  
**Creative Fusion:** **Editorial Commerce** × **Modern Brutalism** × **Premium Glassmorphism**  
**Styling Architecture:** Semantic CSS Design Tokens (`tokens.css`) + Modular Component Stylesheets + `lucide-react` Icons

---

## 1. Visual Identity & Color Palette (HEX Codes)

Instead of generic blue-and-white templates, the storefront uses a tactile **gallery-paper & obsidian** foundation anchored by **burnished terracotta** and **translucent frosted glass**.

### Surface & Ink Tokens
| Token | CSS Variable | HEX / Value | Usage |
|---|---|---|---|
| **Alabaster Paper** | `--bg-canvas` | `#F6F4EF` | Primary page canvas and warm architectural backdrop |
| **Gallery White** | `--bg-surface` | `#FFFFFF` | High-contrast product cards, active panels, inputs |
| **Raw Parchment** | `--bg-subtle` | `#ECE8DF` | Secondary bands, category tiles, trust blocks |
| **Obsidian Ink** | `--ink-primary` | `#111111` | Display headlines, product titles, brutalist rules |
| **Warm Stone Ink** | `--ink-secondary` | `#57534E` | Editorial copy, metadata, secondary labels |
| **Muted Ash** | `--ink-muted` | `#8A847C` | Index tags, placeholders, timestamps |
| **Architectural Hairline** | `--border-hairline` | `#D6D1C7` | 1px brutalist gridlines, dividers, card frames |
| **Hard Ink Border** | `--border-ink` | `#111111` | High-contrast buttons, active filters, brutalist frames |

### Accent & Semantic Tokens
| Token | CSS Variable | HEX | Usage |
|---|---|---|---|
| **Burnished Terracotta** | `--accent` | `#C2410C` | Primary CTAs, live cart counter, active indicators |
| **Terracotta Hover** | `--accent-hover` | `#9A3412` | Primary hover and pressed states |
| **Terracotta Wash** | `--accent-soft` | `rgba(194, 65, 12, 0.10)` | Highlighted tags, active pill backgrounds |
| **Forest Sage (Success)** | `--status-success` | `#15803D` | In-stock indicators, `Delivered`, cart confirmation |
| **Amber Ochre (Warning)** | `--status-warning` | `#B45309` | Low stock (`<= 5`), `Pending` orders |
| **Cobalt Ink (Info)** | `--status-info` | `#1D4ED8` | `Confirmed` & `Shipped` badges |
| **Crimson (Danger)** | `--status-danger` | `#B91C1C` | Errors, `Out of Stock`, `Cancelled` orders |

### Selective Glassmorphism Tokens
Applied **only** to floating/layered surfaces (`backdrop-filter: blur(18px) saturate(160%)` with solid high-opacity fallbacks):
- **Light Frosted Glass (`--glass-light`):** `rgba(255, 255, 255, 0.72)`, fallback `#FFFFFF` / `rgba(255, 255, 255, 0.94)`, border `1px solid rgba(255, 255, 255, 0.65)`, inner specular highlight `inset 0 1px 0 rgba(255, 255, 255, 0.85)`, shadow `0 16px 40px rgba(17, 17, 17, 0.08)`.
- **Smoked Obsidian Glass (`--glass-dark`):** `rgba(17, 17, 17, 0.68)`, fallback `#18181B`, border `1px solid rgba(255, 255, 255, 0.18)`, white text `#F6F4EF`.
- **8 Selective Glass Surfaces:**
  1. Floating translucent navigation bar
  2. Hero editorial telemetry & callout panels
  3. Category image overlay plates
  4. Product quick-action hover buttons
  5. Floating price & index tags
  6. Slide-over Shopping Cart glass drawer
  7. Login & Registration glass cards
  8. Floating toast / status feedback bar

---

## 2. Typography

- **Display Font:** `'Syne', sans-serif` — bold, architectural, oversized editorial headlines (`font-weight: 700–800`, tight `-0.03em` tracking).
- **UI & Body Font:** `'Inter', -apple-system, BlinkMacSystemFont, sans-serif` — clean, crisp legibility at all sizes.
- **Technical / Index Font:** `'JetBrains Mono', ui-monospace, monospace` — used for catalog index numbers (`01 // 08`), tabular prices, SKU/stock codes, and brutalist micro-labels.

### Scale & Rhythm
- **Hero Display (`h1`):** `clamp(2.75rem, 6vw, 5.5rem)`, line-height `0.96`, tracking `-0.035em`.
- **Section Heading (`h2`):** `clamp(1.75rem, 3vw, 2.75rem)`, line-height `1.05`, tracking `-0.025em`.
- **Brutalist Micro-Label:** `0.72rem` (`11.5px`) monospace uppercase, tracking `0.14em`.
- **Corners & Elevation:** Sharp architectural `2px`–`4px` corners on brutalist frames & grid cards; `12px`–`16px` exclusively on floating glass panels and pill tags.

---

## 3. Navbar & Footer

### Floating Glass Navbar
- Fixed floating capsule (`top: 12px`, `max-width: 1360px`, `width: calc(100% - 24px)`) using `--glass-light` with `1px solid rgba(17, 17, 17, 0.10)`.
- **Left:** Custom geometric `CA //` monogram emblem + **ATELIER** wordmark (`/`), plus editorial links (`Catalog`, `Featured`, `Arrivals`, `Account`, `Admin`).
- **Center/Right:** Expandable/inline glass search bar routing to `/products?search=...`, Account link (`/login`), and **Cart Drawer Trigger** showing live item count in a terracotta pill.
- **Mobile (`< 900px`):** Compact floating bar with brand mark, Cart trigger, and Hamburger drawer revealing search and all navigation routes.

### Editorial Footer
- High-contrast Obsidian (`#111111`) architectural footer with `#F6F4EF` typography, `1px solid rgba(255,255,255,0.12)` gridlines:
  - **Oversized Footer Wordmark** + brand manifesto.
  - **Columns:** Navigation, Customer Support, Social Links, and Newsletter subscription UI (frontend validation feedback, no fake backend submission).

---

## 4. Homepage Layout (`/`)

1. **Asymmetric Editorial Hero (`12-column` split):**
   - Left (`7 cols`): Monospace edition tag (`ISSUE 01 — AUTUMN / STUDIO DROP`), oversized `Syne` display headline (*"OBJECTS FOR CONSIDERED LIVING"*), asymmetric sub-copy offset right, dual brutalist/glass CTAs (`Explore Catalog` + `View Featured`).
   - Right (`5 cols`): Tall editorial campaign photograph with a floating frosted-glass spec panel (`Featured Drop · Stocked · COD Ready`) and floating terracotta price tag.
2. **Asymmetric Category Showcase:**
   - Editorial 4-category mosaic with varied proportions (1 tall portrait feature + 1 wide horizontal banner + 2 balanced squares), crisp photography, zoom-on-hover transitions, and frosted-glass bottom overlay bars showing category index (`01`–`04`), title, and item count.
3. **Featured Products — Editorial Showcase (Non-Uniform):**
   - **Lead Spotlight Card** (wide horizontal 2-column feature with large studio imagery, full rating, stock status, and instant Add to Cart) paired with **3 staggered asymmetric cards** featuring floating glass price tags, hover image swap/zoom, and glass quick-action buttons.
4. **Latest Arrivals — Architectural Strip / Bento Row:**
   - Visually distinct from Featured Products: numbered `1px`-bordered editorial rail/bento cards with monospace sequence tags (`NEW // 01` – `04`), crisp square crops, rating readout, stock indicator, and tactile brutalist `Add to Cart` action.
5. **Brand / Trust Section:**
   - 4-column `1px`-bordered brutalist grid showcasing **Quality Products**, **Secure Shopping**, **Easy Returns**, and **Cash on Delivery** with oversized index numbers (`01`–`04`), Lucide icons, and editorial captions.

---

## 5. Product Listing Page (`/products`)

- Editorial header banner with active filter summary and result count.
- Sticky frosted-glass filter toolbar: search input, category pills, sort select (`Newest`, `Price: Low -> High`, `Price: High -> Low`), and clear-filters control.
- Non-repetitive responsive grid (alternating featured/wide rhythm on desktop or clean `3–4` column architectural cards on filtered views) with `ProductCard` support for ratings, stock status, hover image transitions, and Add to Cart.

---

## 6. Product Details Page (`/products/:id`)

- Monospace breadcrumb (`HOME / CATALOG / CATEGORY / ITEM`).
- Asymmetric `60% / 40%` layout: gallery-framed high-resolution image + secondary angle thumbnail preview on the left; floating/sticky editorial spec column on the right with price, star rating, live stock indicator, quantity stepper capped at `stock`, Add to Cart CTA, and COD assurance panel.

---

## 7. Cart Drawer, Cart Page (`/cart`) & Checkout (`/checkout`)

- **Slide-Over Glass Cart Drawer:** Accessible from any page via the Navbar cart button; frosted glass backdrop (`--glass-light`), live item list, `+ / -` quantity steppers capped at stock, item removal, subtotal, and CTAs to `View Full Cart` or `Proceed to Checkout`.
- **Shopping Cart Page (`/cart`) & Checkout Page (`/checkout`):** Consistent editorial framing, 2-column summary split, COD payment block, and clean preparation for Milestone 8–9 API wiring.

---

## 8. Login (`/login`) & Registration (`/register`)

- Split editorial canvas with atmospheric architectural imagery on one side and a **frosted-glass authentication panel** on the other—maintaining `>= 4.5:1` text contrast and clean inline validation UI (no fake auth backend).

---

## 9. Customer Dashboard & Order History (`/orders`, `/orders/:id`)

- Clean brutalist-ruled order cards with monospace Order IDs, semantic status badges (`Pending`, `Confirmed`, `Shipped`, `Delivered`, `Cancelled`), visual order progress stepper, and item snapshots.

---

## 10. Admin Dashboard (`/admin/*`)

- Obsidian/paper split shell with `240px` sidebar (`Dashboard`, `Products`, `Add Product`, `Customers`), KPI summary cards with `tabular-nums`, inline order status selector, and image-URL preview forms.

---

## 11. Responsive Design Rules

- **Desktop (`>= 1024px`):** Asymmetric 12-column hero, varied-ratio category mosaic, spotlight + staggered Featured showcase, and persistent floating glass navbar.
- **Tablet (`640px – 1023px`):** 2-column balanced grids, stacked spotlight card above secondary cards, drawer navigation below `900px`.
- **Mobile (`< 640px`):** Single-column flow, `44px+` touch targets, reduced blur intensity where needed + solid high-opacity fallbacks for crisp mobile frame rates, and `prefers-reduced-motion` support disabling non-essential motion.

---

## 12. Reusable React Components

- `Navbar.jsx` · `Footer.jsx` · `CartDrawer.jsx` · `ProductCard.jsx` · `QuantityStepper.jsx` · `StatusBadge.jsx` · `ToastNotification.jsx` · `SectionHeader.jsx` · `PageShell.jsx`
- State & Data Layer: `context/CartContext.jsx`, `hooks/useCart.js`, `data/products.js` (curated studio product & category dataset ready to swap for `/api/products` in Milestone 9).

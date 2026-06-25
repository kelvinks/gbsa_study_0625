---
name: Horizon SaaS
colors:
  surface: '#faf8ff'
  surface-dim: '#ced9fd'
  surface-bright: '#faf8ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f2f3ff'
  surface-container: '#eaedff'
  surface-container-high: '#e2e7ff'
  surface-container-highest: '#dae2ff'
  on-surface: '#0f1b35'
  on-surface-variant: '#464557'
  inverse-surface: '#25304b'
  inverse-on-surface: '#eef0ff'
  outline: '#777589'
  outline-variant: '#c8c4da'
  surface-tint: '#4f33ff'
  primary: '#2f00c8'
  on-primary: '#ffffff'
  primary-container: '#4318ff'
  on-primary-container: '#c9c4ff'
  inverse-primary: '#c5c0ff'
  secondary: '#4f5d8a'
  on-secondary: '#ffffff'
  secondary-container: '#bccaff'
  on-secondary-container: '#465482'
  tertiary: '#004733'
  on-tertiary: '#ffffff'
  tertiary-container: '#006147'
  on-tertiary-container: '#3ae3ad'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#e3dfff'
  primary-fixed-dim: '#c5c0ff'
  on-primary-fixed: '#130067'
  on-primary-fixed-variant: '#3600e1'
  secondary-fixed: '#dbe1ff'
  secondary-fixed-dim: '#b7c5f9'
  on-secondary-fixed: '#071843'
  on-secondary-fixed-variant: '#374571'
  tertiary-fixed: '#5dfdc5'
  tertiary-fixed-dim: '#35dfaa'
  on-tertiary-fixed: '#002116'
  on-tertiary-fixed-variant: '#00513b'
  background: '#faf8ff'
  on-background: '#0f1b35'
  surface-variant: '#dae2ff'
typography:
  display-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 48px
    fontWeight: '800'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 34px
    fontWeight: '700'
    lineHeight: 42px
    letterSpacing: -0.01em
  headline-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 36px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
  headline-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 20px
    fontWeight: '700'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0.05em
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '700'
    lineHeight: 16px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 4px
  xs: 8px
  sm: 12px
  md: 16px
  lg: 24px
  xl: 32px
  xxl: 48px
  container-margin: 24px
  gutter: 20px
---

## Brand & Style

This design system is engineered for high-performance SaaS environments, prioritizing clarity, professional authority, and a sophisticated "command center" aesthetic. The brand personality is dependable yet forward-leaning, utilizing a **Modern Corporate** style that blends the structural integrity of enterprise software with the fluidity of contemporary web applications.

The visual language relies on a **Card-Based Architecture**, where data density is balanced by generous whitespace and a refined depth system. The emotional response should be one of "effortless control"—where complex data feels approachable and actionable. 

Key style attributes:
- **Cleanliness:** Strict adherence to alignment and a reduction of unnecessary visual noise.
- **Precision:** High-contrast borders and purposeful use of color to draw attention to critical metrics.
- **Modernity:** Subtle gradients and soft shadows that provide a premium, tactile feel without the heaviness of traditional skeuomorphism.

## Colors

The palette is centered around **Deep Indigo (#4318FF)**, a color that evokes trust and high-tech sophistication. This is supported by a functional hierarchy of blues and grays that distinguish between active states, inactive labels, and structural boundaries.

### Color Strategy
- **Primary (Indigo):** Reserved for primary actions, progress indicators, and brand touchpoints.
- **Secondary (Slate Blue):** Used for supporting text, icons, and secondary navigational elements.
- **Tertiary (Green):** Integrated specifically for "success" states and positive growth metrics in dashboard views.
- **Neutral (Cool Gray):** Defines borders, disabled states, and subtle background text.

### Dark Mode
The design system maintains high contrast in dark mode by utilizing a deep navy base (`#0B1437`) rather than pure black, ensuring that the primary indigo remains vibrant while maintaining legibility.

## Typography

This design system uses a dual-font approach to maximize readability and brand impact. **Plus Jakarta Sans** is utilized for headlines to provide a modern, slightly rounded, and friendly professional tone. **Inter** is the workhorse for all body copy, data points, and labels, chosen for its exceptional legibility at small sizes and high X-height.

### Hierarchy Rules
- **Headlines:** Always Bold (700) or ExtraBold (800) to create a clear "anchor" for the user's eye on the dashboard.
- **Labels:** Small labels use uppercase with increased letter spacing to differentiate metadata from standard body text.
- **Responsiveness:** Large displays scale down by approximately 20% on mobile devices to prevent text wrapping issues while maintaining the bold visual weight.

## Layout & Spacing

The design system employs a **12-column Fluid Grid** with a maximum container width of 1600px for ultra-wide displays. The spacing rhythm is based on a **4px baseline grid**, ensuring all elements align mathematically.

### Grid & Layout Rules
- **Dashboard Structure:** Left-hand sidebar (fixed at 280px) with a fluid content area.
- **Card Spacing:** Internal padding within cards is strictly `lg` (24px) to ensure data doesn't feel cramped.
- **Margins:** Desktop views use `xxl` (48px) top/bottom margins to allow the UI to "breathe," while mobile views collapse this to `lg` (24px).
- **Gaps:** Use `lg` (24px) for horizontal gaps between main cards to create a clear separation of concerns.

## Elevation & Depth

Visual hierarchy is established through **Tonal Layers** and **Ambient Shadows**. Instead of traditional harsh drop shadows, this design system uses soft, diffused "shadow glows" that match the UI's modern aesthetic.

- **Level 0 (Base):** The background color (`#F4F7FE`), providing a neutral canvas.
- **Level 1 (Cards):** Surface color with a very subtle 1px border (`#E9EDF7`) and a soft shadow (0px 18px 40px rgba(112, 144, 176, 0.12)).
- **Level 2 (Hover/Active):** Slightly increased shadow spread to indicate interactivity.
- **Level 3 (Modals/Popovers):** Higher elevation with a backdrop blur (10px) to focus the user's attention.

In dark mode, depth is communicated via surface color lightness rather than shadow intensity. Level 1 surfaces are slightly lighter than the Level 0 background.

## Shapes

The shape language is defined by **pronounced, friendly curves**. This softens the "industrial" feel of data-heavy SaaS applications.

- **Main Cards:** Use `rounded-xl` (24px) for a soft, modern dashboard feel.
- **Buttons & Inputs:** Use `rounded-lg` (16px) to maintain consistency with the cards.
- **Chips/Badges:** Are fully rounded (Pill-shaped) to distinguish them from interactive buttons.
- **Selection States:** Active menu items and tabs use a 4px vertical or horizontal pill indicator rather than sharp lines.

## Components

### Buttons
Primary buttons use the Indigo base with white text. They should have a subtle gradient (top to bottom) to provide a tactile feel. Secondary buttons use a ghost style (transparent background, Indigo text/border).

### Input Fields
Inputs are large (48px - 54px height) with a light gray background (`#F4F7FE`) in light mode. The focus state transitions the border to Primary Indigo and adds a subtle blue outer glow.

### Cards
The core of the dashboard. Every card must have a title in `headline-sm` and use the defined elevation shadows. Cards should be used to group related metrics or single data visualizations.

### Chips & Status Indicators
Status indicators (Active, Pending, Error) use a low-opacity background of the status color with a high-opacity text color for maximum readability (e.g., Success: 10% Green bg, 100% Green text).

### Navigation Sidebar
The sidebar uses a clean, vertical layout. Active links are highlighted by a bold vertical bar on the right side of the link and a shift to the Primary color for both the icon and text.
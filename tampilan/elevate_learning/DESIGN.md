---
name: Elevate Learning
colors:
  surface: '#faf8ff'
  surface-dim: '#d2d9f4'
  surface-bright: '#faf8ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f2f3ff'
  surface-container: '#eaedff'
  surface-container-high: '#e2e7ff'
  surface-container-highest: '#dae2fd'
  on-surface: '#131b2e'
  on-surface-variant: '#464555'
  inverse-surface: '#283044'
  inverse-on-surface: '#eef0ff'
  outline: '#767586'
  outline-variant: '#c6c5d7'
  surface-tint: '#474adb'
  primary: '#4143d5'
  on-primary: '#ffffff'
  primary-container: '#5b5fef'
  on-primary-container: '#f9f6ff'
  inverse-primary: '#c0c1ff'
  secondary: '#712ae2'
  on-secondary: '#ffffff'
  secondary-container: '#8a4cfc'
  on-secondary-container: '#fffbff'
  tertiary: '#904400'
  on-tertiary: '#ffffff'
  tertiary-container: '#b55700'
  on-tertiary-container: '#fff6f2'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#e1e0ff'
  primary-fixed-dim: '#c0c1ff'
  on-primary-fixed: '#05006c'
  on-primary-fixed-variant: '#2c2cc3'
  secondary-fixed: '#eaddff'
  secondary-fixed-dim: '#d2bbff'
  on-secondary-fixed: '#25005a'
  on-secondary-fixed-variant: '#5a00c6'
  tertiary-fixed: '#ffdbc8'
  tertiary-fixed-dim: '#ffb689'
  on-tertiary-fixed: '#311300'
  on-tertiary-fixed-variant: '#733500'
  background: '#faf8ff'
  on-background: '#131b2e'
  surface-variant: '#dae2fd'
typography:
  display-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 48px
    fontWeight: '800'
    lineHeight: 60px
    letterSpacing: -0.02em
  display-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 36px
    fontWeight: '800'
    lineHeight: 44px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 30px
    fontWeight: '700'
    lineHeight: 38px
    letterSpacing: -0.01em
  headline-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
  title-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 8px
  container-max-width: 1280px
  gutter: 24px
  margin-mobile: 16px
  margin-desktop: 32px
  stack-xs: 4px
  stack-sm: 12px
  stack-md: 24px
  stack-lg: 48px
---

## Brand & Style

The design system is engineered for the next generation of Indonesian learners, bridging the gap between high-fidelity SaaS professionalism and youthful energy. It targets a demographic (13-18) that is digitally native, demanding interfaces that feel as fluid and polished as their favorite social platforms, yet structured enough to facilitate deep focus.

The design style is **Corporate / Modern** with a **Tech-Focused** edge. It leans heavily into a clean, high-contrast aesthetic characterized by generous whitespace and precise geometry. The brand personality is "Sophisticated-Academic"—it treats students with respect by avoiding "kiddie" metaphors, instead using sleek gradients and sharp typography to signal a premium, future-forward educational environment.

Key visual pillars:
- **Clarity over Clutter:** Every element has room to breathe, reducing cognitive load during study sessions.
- **Dynamic Energy:** Subtle motion and vibrant accents keep the experience from feeling sterile.
- **High-Fidelity Trust:** Pixel-perfect alignment and consistent depth signify a reliable, world-class tool.

## Colors

The palette is centered on a vibrant "Electric Indigo" primary, which provides a tech-centric feel. The secondary "Deep Violet" is reserved for high-level progression elements and "Premium" features. 

- **Primary (#5B5FEF):** Used for main actions, active states, and navigation highlights.
- **Secondary (#7C3AED):** Used for rewards, gamification elements, and accentuating secondary CTA paths.
- **Accent (#22C55E):** Exclusively for "Success" states—completion badges, correct answers, and progress indicators.
- **Neutral/Text (#0F172A):** A deep navy-black used for all high-contrast typography to ensure readability.
- **Background (#F8FAFC):** A cool, off-white slate that reduces eye strain during long reading periods compared to pure white.

Gradients should be used sparingly, primarily as subtle backgrounds for cards or "Hero" banners, transitioning from Primary to Secondary at a 135-degree angle.

## Typography

The typography system utilizes **Plus Jakarta Sans** exclusively. Its modern, geometric construction and high x-height make it exceptionally legible for educational content.

- **Headlines:** Use Extra Bold (800) or Bold (700) weights with slightly tightened letter-spacing to create a strong visual anchor.
- **Section Titles:** Use Medium (500) or SemiBold (600) to distinguish hierarchy without competing with main headings.
- **Body Text:** Stick to Regular (400) weight for long-form reading. 16px is the baseline for body text to ensure accessibility for all users.
- **Labels:** Use SemiBold (600) for UI labels like buttons and tags, often in a slightly smaller font size (12-14px) for better information density.

## Layout & Spacing

This design system employs a **12-column Fluid Grid** for desktop and a **4-column grid** for mobile. The spacing logic is based on an **8px linear scale**, ensuring mathematical harmony between all elements.

- **Desktop:** 12 columns, 24px gutters, and 32px side margins. Max container width is 1280px to prevent lines of text from becoming too wide for comfortable reading.
- **Mobile:** 4 columns, 16px gutters, 16px side margins.
- **Content Blocks:** Use "stack-lg" (48px) to separate major sections. Use "stack-md" (24px) for spacing within card groups or related content pieces.

Layouts should favor verticality and modularity. In a learning context, use a "Sidebar + Content" layout for the main dashboard to keep navigation persistent.

## Elevation & Depth

Hierarchy is established through **Ambient Shadows** and **Tonal Layering**. The background is kept neutral (#F8FAFC), while interactive surfaces are pure white (#FFFFFF).

- **Surface Levels:** 
  - Level 0: Background (#F8FAFC).
  - Level 1: Main content cards. Soft, highly diffused shadow (0px 4px 20px rgba(15, 23, 42, 0.05)).
  - Level 2: Hover states and active modals. More pronounced shadow (0px 10px 30px rgba(15, 23, 42, 0.08)).
- **Depth Cues:** Use very thin, low-contrast borders (1px solid #E2E8F0) on cards to define boundaries where shadows may be too subtle on some screens.
- **Interactive Blurs:** For floating navigation bars or overlays, use a backdrop-blur (12px) with 80% opacity to maintain context of the underlying content.

## Shapes

The shape language is **Rounded**, reflecting the youthful and approachable nature of the student demographic. 

- **Primary Cards & Modals:** Use `rounded-lg` (1rem / 16px) for the main container structures.
- **Buttons & Inputs:** Use `rounded` (0.5rem / 8px) to maintain a crisp, professional look.
- **Tags & Indicators:** Use "Pill-shaped" (999px) for status indicators (e.g., "In Progress," "Completed") to distinguish them from interactive buttons.
- **Icons:** Use modern line icons with a 2px stroke and slightly rounded ends to match the UI's geometry.

## Components

### Buttons
- **Primary:** Background #5B5FEF, text white, 8px radius. Use a subtle shadow. On hover, darken background slightly.
- **Secondary:** Transparent background with #5B5FEF border and text. 
- **Ghost:** No background or border, #5B5FEF text. Used for less prominent actions like "Cancel."

### Input Fields
- White background with #E2E8F0 border. On focus, border changes to #5B5FEF with a soft glow (2px spread).
- Labels are always visible above the field in `label-md` bold text.

### Cards
- Rounded corners (16px), white background, and a subtle #E2E8F0 border.
- Include a 4px colored top-accent strip for specific categories (e.g., Green for Math, Purple for Science).

### Progress Bars
- Background #F1F5F9, fill color #22C55E. 
- Height should be 8px with fully rounded ends. 

### Learning Specifics
- **Lesson Lists:** Use a vertical "timeline" style with nodes. Completed lessons get a green checkmark; current lessons are outlined in primary blue.
- **Gamification Chips:** Small badges with secondary #7C3AED backgrounds and white text to signify points or level-ups.
- **Empty States:** Use modern, line-art illustrations with a primary color tint to keep the experience encouraging even when content is missing.
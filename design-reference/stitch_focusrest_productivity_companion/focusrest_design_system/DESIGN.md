---
name: FocusRest Design System
colors:
  surface: '#101415'
  surface-dim: '#101415'
  surface-bright: '#363a3b'
  surface-container-lowest: '#0b0f10'
  surface-container-low: '#191c1e'
  surface-container: '#1d2022'
  surface-container-high: '#272a2c'
  surface-container-highest: '#323537'
  on-surface: '#e0e3e5'
  on-surface-variant: '#c6c6cd'
  inverse-surface: '#e0e3e5'
  inverse-on-surface: '#2d3133'
  outline: '#8f9097'
  outline-variant: '#45464d'
  surface-tint: '#bec6e0'
  primary: '#bec6e0'
  on-primary: '#273044'
  primary-container: '#10192c'
  on-primary-container: '#798299'
  inverse-primary: '#555e74'
  secondary: '#45dfa4'
  on-secondary: '#003825'
  secondary-container: '#00bd85'
  on-secondary-container: '#00452e'
  tertiary: '#b8c4ff'
  on-tertiary: '#1a2b6a'
  tertiary-container: '#00124f'
  on-tertiary-container: '#6f7ec2'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#dae2fd'
  primary-fixed-dim: '#bec6e0'
  on-primary-fixed: '#121b2e'
  on-primary-fixed-variant: '#3e475c'
  secondary-fixed: '#68fcbf'
  secondary-fixed-dim: '#45dfa4'
  on-secondary-fixed: '#002114'
  on-secondary-fixed-variant: '#005137'
  tertiary-fixed: '#dde1ff'
  tertiary-fixed-dim: '#b8c4ff'
  on-tertiary-fixed: '#001354'
  on-tertiary-fixed-variant: '#334282'
  background: '#101415'
  on-background: '#e0e3e5'
  surface-variant: '#323537'
typography:
  display-timer:
    fontFamily: Inter
    fontSize: 84px
    fontWeight: '600'
    lineHeight: 100px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '500'
    lineHeight: 32px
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
  label-caps:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '700'
    lineHeight: 16px
    letterSpacing: 0.05em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 8px
  container-padding: 40px
  gutter-md: 24px
  element-gap: 16px
  section-margin: 64px
---

## Brand & Style

The design system is centered on the intersection of productivity and well-being. It adopts a **Corporate Modern** aesthetic infused with **Glassmorphism**, specifically tailored for the Windows 11 ecosystem. The brand personality is "The Quiet High-Performer"—it is professional, unobtrusive, and deeply soothing. 

The UI prioritizes a "calm-tech" approach, reducing cognitive load through generous whitespace and a hierarchy that emphasizes focus over decoration. By utilizing the Windows Mica and Acrylic material metaphors, the design system feels native to the desktop environment while maintaining a premium, high-fidelity distinction.

The emotional response should be one of immediate relief and mental clarity. When in 'Focus' mode, the UI recedes to support deep work; in 'Rest' mode, it softens further to signal a psychological break from the intensity of the screen.

## Colors

The palette is optimized for long-duration desktop use, utilizing a **Deep Dark** default mode to mitigate eye strain. 

- **Foundational Neutrals:** The primary background uses a deep navy charcoal. In 'Rest' mode, this shifts to a slightly warmer, deeper indigo to differentiate the headspace.
- **Functional Accents:** 
    - **Mint Green:** Reserved for active work states, progress indicators during focus sessions, and primary call-to-actions related to productivity.
    - **Lavender:** Used for rest periods, meditative tasks, and restorative intervals. 
- **Text Contrast:** Primary text is kept at high-contrast white (95%+) for maximum legibility against dark backgrounds, while secondary metadata uses a muted slate to maintain visual hierarchy.

## Typography

The design system utilizes **Inter** for its exceptional clarity on high-DPI displays. The typographic scale is designed for instant scannability.

- **Display Timer:** The largest element in the UI, used for countdowns. It features a slight negative letter spacing to feel compact and modern.
- **Caps Labels:** Used for utility headers (e.g., "SOUNDS," "NEXT TASK") to provide a professional, structured feel without needing large font sizes.
- **Body Text:** Optimized with generous line-height to ensure that even instructional text during "Rest" periods feels breathable and easy to digest.

## Layout & Spacing

The layout follows an **8px linear grid system** to align with Windows desktop standards. 

- **Composition:** A centered, symmetrical layout is preferred for the main application view to foster a sense of balance. 
- **Whitespace:** Elements are given significant breathing room. Large margins (40px+) around the main timer and activity cards prevent the UI from feeling "cramped," which is essential for a wellness application.
- **Adaptive Grid:** For dashboard views, use a 12-column fluid grid with 24px gutters, allowing modules to span 4, 6, or 8 columns depending on content density.

## Elevation & Depth

Depth is achieved through **Glassmorphism and Tonal Layering** rather than traditional heavy shadows.

- **Background (Mica):** The primary app window uses the Mica effect, allowing the user's desktop wallpaper to subtly tint the deep navy background, creating a sense of place.
- **Cards (Acrylic):** Floating UI elements like the activity card or music player use a semi-transparent Acrylic material (60% opacity) with a 40px background blur.
- **Strokes:** To define edges on dark backgrounds, use 1px "inner glows" or subtle borders (White @ 10% opacity) instead of drop shadows. This creates a crisp, high-fidelity "glass" edge.
- **Shadows:** When necessary for floating modals, use highly diffused, large-radius shadows (Blur: 30px, Opacity: 20%, Color: Black).

## Shapes

The shape language is consistently **Rounded**, leaning into the Windows 11 aesthetic.

- **Primary Cards:** Use a 12px (`rounded-lg`) corner radius for large containers.
- **Buttons and Chips:** Use pill-shaped (fully rounded) containers for secondary actions and status indicators to provide a friendlier, softer feel.
- **Progress Indicators:** Progress rings and bars must use rounded caps to maintain the soothing visual flow. Sharp corners are strictly avoided to ensure the UI feels "safe" and inviting.

## Components

- **Buttons:** Primary buttons use a subtle gradient of the accent color (Mint or Lavender). Hover states should involve a brightness increase of 10% rather than a color shift.
- **Progress Rings:** Central to the gamification, these are thin-stroke (4px-6px) concentric circles. Use a glow effect (outer blur) on the active progress line to signify "energy."
- **Activity Cards:** These house exercise instructions. They must include a subtle top-border gradient in the mode's accent color to link the content to the current state (Work vs. Rest).
- **Audio Player:** A minimalist, horizontal bar with rounded ends. Controls should use professional, thin-line iconography. The volume slider uses a "track and thumb" metaphor with a mint-green active state.
- **Achievement Badges:** Monochromatic, line-art icons housed within circular acrylic containers. They appear with a subtle "fade and scale" animation to reward the user without being jarring.
- **Input Fields:** Bottom-line or very subtle ghost-box styling to minimize visual noise. Focus states are indicated by a 2px mint-green underline.
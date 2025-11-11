/**
 * Typography Utility Classes
 *
 * This file contains pre-defined typography class combinations for consistent
 * text styling across the application. All sizes use fluid responsive scaling
 * with clamp() defined in tailwind.config.js
 *
 * Usage: Import and apply these classes in your components
 * Example: <h1 className={typography.h1}>Heading</h1>
 */

export const typography = {
  // Headings
  h1: "text-3xl font-bold leading-tight tracking-tight",
  h2: "text-2xl font-bold leading-snug tracking-tight",
  h3: "text-xl font-semibold leading-snug tracking-tight",
  h4: "text-lg font-semibold leading-normal",
  h5: "text-base font-semibold leading-normal",
  h6: "text-sm font-semibold leading-normal",

  // Body text
  body: "text-base leading-relaxed",
  bodyLarge: "text-lg leading-relaxed",
  bodySmall: "text-sm leading-normal",

  // Captions and labels
  caption: "text-xs leading-normal tracking-wide",
  label: "text-sm font-medium leading-normal",
  labelSmall: "text-xs font-medium leading-normal tracking-wide",

  // Special text
  lead: "text-lg leading-relaxed text-muted-foreground",
  muted: "text-sm text-muted-foreground leading-normal",
  code: "text-sm font-mono bg-muted px-1.5 py-0.5 rounded",

  // Interactive elements
  button: "text-sm font-medium leading-none",
  buttonLarge: "text-base font-medium leading-none",
  buttonSmall: "text-xs font-medium leading-none",

  // Link
  link: "text-base underline underline-offset-4 hover:text-primary transition-colors",
  linkSmall: "text-sm underline underline-offset-2 hover:text-primary transition-colors",

  // Utility classes for responsive adjustments
  responsive: {
    // Mobile-first responsive headings
    h1Mobile: "text-2xl sm:text-3xl font-bold leading-tight tracking-tight",
    h2Mobile: "text-xl sm:text-2xl font-bold leading-snug tracking-tight",
    h3Mobile: "text-lg sm:text-xl font-semibold leading-snug tracking-tight",

    // Responsive body text
    bodyMobile: "text-sm sm:text-base leading-relaxed",
    captionMobile: "text-xs sm:text-sm leading-normal",
  }
} as const;

/**
 * Typography Configuration Constants
 *
 * Base values for the fluid typography system
 */
export const typographyConfig = {
  // Base font size (used in html)
  baseFontSize: "16px",

  // Font families
  fonts: {
    sans: "var(--font-inter)",
    mono: "var(--font-inter)",
  },

  // Line heights
  lineHeights: {
    tight: 1.25,
    snug: 1.3,
    normal: 1.5,
    relaxed: 1.6,
    loose: 1.8,
  },

  // Letter spacing
  letterSpacing: {
    tighter: "-0.03em",
    tight: "-0.02em",
    normal: "0",
    wide: "0.01em",
    wider: "0.02em",
  },

  // Font weights
  fontWeights: {
    regular: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },

  // Breakpoints (should match tailwind.config.js)
  breakpoints: {
    xs: "375px",
    sm: "640px",
    md: "768px",
    lg: "1024px",
    xl: "1280px",
    "2xl": "1536px",
  },

  // Size scale (approximate pixel values at base viewport)
  sizes: {
    xs: "12px - 14px",
    sm: "14px - 16px",
    base: "16px - 18px",
    lg: "16px - 20px",
    xl: "20px - 24px",
    "2xl": "24px - 30px",
    "3xl": "30px - 36px",
    "4xl": "36px - 48px",
  }
} as const;

/**
 * Helper function to combine typography classes with custom classes
 *
 * @param typographyClass - The typography class from the typography object
 * @param customClasses - Additional custom classes
 * @returns Combined class string
 *
 * @example
 * const className = combineTypography(typography.h1, "text-primary mb-4")
 */
export function combineTypography(
  typographyClass: string,
  customClasses?: string
): string {
  return customClasses
    ? `${typographyClass} ${customClasses}`
    : typographyClass;
}

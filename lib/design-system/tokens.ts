/**
 * Design System Tokens
 * Professional healthcare dashboard design system
 * Following Epic/Cerner aesthetic with modern, accessible design
 */

export const designTokens = {
  // Typography Scale
  typography: {
    fontFamily: {
      sans: 'var(--font-inter)',
      mono: 'var(--font-inter)',
    },
    fontSize: {
      xs: 'clamp(0.75rem, 0.7rem + 0.25vw, 0.875rem)',      // 12-14px
      sm: 'clamp(0.875rem, 0.85rem + 0.125vw, 1rem)',       // 14-16px
      base: 'clamp(1rem, 0.95rem + 0.25vw, 1.125rem)',      // 16-18px
      lg: 'clamp(1rem, 0.9rem + 0.5vw, 1.25rem)',           // 16-20px
      xl: 'clamp(1.25rem, 1.1rem + 0.75vw, 1.5rem)',        // 20-24px
      '2xl': 'clamp(1.5rem, 1.3rem + 1vw, 1.875rem)',       // 24-30px
    },
    fontWeight: {
      regular: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
    },
    lineHeight: {
      tight: 1.25,
      snug: 1.375,
      normal: 1.5,
      relaxed: 1.625,
    },
    letterSpacing: {
      tight: '-0.02em',
      normal: '0',
      wide: '0.01em',
    },
  },

  // Color System (Healthcare Professional Palette)
  colors: {
    // Primary Brand
    primary: {
      50: '#E8F4F8',
      100: '#D1E9F1',
      200: '#A3D3E3',
      300: '#75BDD5',
      400: '#47A7C7',
      500: '#1976d2',  // Main primary
      600: '#155FA5',
      700: '#114879',
      800: '#0D324E',
      900: '#091B27',
    },

    // Semantic Colors
    success: {
      50: '#E8F5E9',
      100: '#C8E6C9',
      500: '#4CAF50',  // Main success
      600: '#43A047',
      700: '#388E3C',
    },

    warning: {
      50: '#FFF8E1',
      100: '#FFECB3',
      500: '#FFA726',  // Main warning
      600: '#FB8C00',
      700: '#F57C00',
    },

    error: {
      50: '#FFEBEE',
      100: '#FFCDD2',
      500: '#EF5350',  // Main error
      600: '#E53935',
      700: '#D32F2F',
    },

    info: {
      50: '#E3F2FD',
      100: '#BBDEFB',
      500: '#2196F3',  // Main info
      600: '#1E88E5',
      700: '#1976D2',
    },

    // Clinical Priority Colors
    priority: {
      high: {
        bg: '#FFEBEE',
        text: '#C62828',
        border: '#EF5350',
      },
      medium: {
        bg: '#FFF8E1',
        text: '#F57C00',
        border: '#FFA726',
      },
      low: {
        bg: '#E8F5E9',
        text: '#2E7D32',
        border: '#66BB6A',
      },
    },

    // Category Colors (for task types)
    category: {
      radiation: {
        bg: '#F3E5F5',
        text: '#7B1FA2',
        border: '#AB47BC',
        icon: '#9C27B0',
      },
      chemotherapy: {
        bg: '#E3F2FD',
        text: '#1565C0',
        border: '#42A5F5',
        icon: '#2196F3',
      },
      investigation: {
        bg: '#E0F7FA',
        text: '#00838F',
        border: '#26C6DA',
        icon: '#00ACC1',
      },
      doctorReview: {
        bg: '#E8F5E9',
        text: '#2E7D32',
        border: '#66BB6A',
        icon: '#4CAF50',
      },
      labTest: {
        bg: '#E0F7FA',
        text: '#00838F',
        border: '#26C6DA',
        icon: '#00ACC1',
      },
      radiology: {
        bg: '#F3E5F5',
        text: '#6A1B9A',
        border: '#AB47BC',
        icon: '#8E24AA',
      },
      medication: {
        bg: '#E8F5E9',
        text: '#2E7D32',
        border: '#66BB6A',
        icon: '#43A047',
      },
      admission: {
        bg: '#FFEBEE',
        text: '#C62828',
        border: '#EF5350',
        icon: '#E53935',
      },
      followUp: {
        bg: '#E3F2FD',
        text: '#1565C0',
        border: '#42A5F5',
        icon: '#1E88E5',
      },
      referral: {
        bg: '#FFF3E0',
        text: '#E65100',
        border: '#FF9800',
        icon: '#F57C00',
      },
    },

    // Neutral Grays
    neutral: {
      0: '#FFFFFF',
      50: '#FAFAFA',
      100: '#F5F5F5',
      200: '#EEEEEE',
      300: '#E0E0E0',
      400: '#BDBDBD',
      500: '#9E9E9E',
      600: '#757575',
      700: '#616161',
      800: '#424242',
      900: '#212121',
      950: '#0F172A',
    },
  },

  // Spacing Scale (8px base)
  spacing: {
    0: '0',
    0.5: '0.125rem',  // 2px
    1: '0.25rem',     // 4px
    1.5: '0.375rem',  // 6px
    2: '0.5rem',      // 8px
    2.5: '0.625rem',  // 10px
    3: '0.75rem',     // 12px
    3.5: '0.875rem',  // 14px
    4: '1rem',        // 16px
    5: '1.25rem',     // 20px
    6: '1.5rem',      // 24px
    7: '1.75rem',     // 28px
    8: '2rem',        // 32px
    10: '2.5rem',     // 40px
    12: '3rem',       // 48px
    16: '4rem',       // 64px
    20: '5rem',       // 80px
  },

  // Border Radius
  borderRadius: {
    none: '0',
    sm: '0.25rem',    // 4px
    DEFAULT: '0.5rem', // 8px
    md: '0.625rem',   // 10px
    lg: '0.75rem',    // 12px
    xl: '1rem',       // 16px
    full: '9999px',
  },

  // Shadows (Subtle, professional)
  shadows: {
    xs: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    sm: '0 1px 3px 0 rgba(0, 0, 0, 0.08), 0 1px 2px -1px rgba(0, 0, 0, 0.08)',
    DEFAULT: '0 4px 6px -1px rgba(0, 0, 0, 0.08), 0 2px 4px -2px rgba(0, 0, 0, 0.08)',
    md: '0 10px 15px -3px rgba(0, 0, 0, 0.08), 0 4px 6px -4px rgba(0, 0, 0, 0.08)',
    lg: '0 20px 25px -5px rgba(0, 0, 0, 0.08), 0 8px 10px -6px rgba(0, 0, 0, 0.08)',
    xl: '0 25px 50px -12px rgba(0, 0, 0, 0.15)',
  },

  // Breakpoints
  breakpoints: {
    xs: '375px',
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    '2xl': '1536px',
  },

  // Z-Index Scale
  zIndex: {
    hide: -1,
    base: 0,
    dropdown: 1000,
    sticky: 1100,
    fixed: 1200,
    modalBackdrop: 1300,
    modal: 1400,
    popover: 1500,
    tooltip: 1600,
  },

  // Transitions
  transitions: {
    fast: '150ms cubic-bezier(0.4, 0, 0.2, 1)',
    base: '200ms cubic-bezier(0.4, 0, 0.2, 1)',
    slow: '300ms cubic-bezier(0.4, 0, 0.2, 1)',
    slowest: '500ms cubic-bezier(0.4, 0, 0.2, 1)',
  },
} as const;

/**
 * Component-specific design tokens
 */
export const componentTokens = {
  card: {
    padding: {
      sm: designTokens.spacing[3],
      md: designTokens.spacing[4],
      lg: designTokens.spacing[6],
    },
    borderRadius: designTokens.borderRadius.md,
    shadow: designTokens.shadows.sm,
    borderWidth: '1px',
  },

  button: {
    height: {
      sm: '2rem',     // 32px
      md: '2.5rem',   // 40px
      lg: '3rem',     // 48px
    },
    padding: {
      sm: `${designTokens.spacing[2]} ${designTokens.spacing[3]}`,
      md: `${designTokens.spacing[2.5]} ${designTokens.spacing[4]}`,
      lg: `${designTokens.spacing[3]} ${designTokens.spacing[6]}`,
    },
    fontSize: {
      sm: designTokens.typography.fontSize.sm,
      md: designTokens.typography.fontSize.base,
      lg: designTokens.typography.fontSize.lg,
    },
    borderRadius: designTokens.borderRadius.DEFAULT,
  },

  badge: {
    padding: `${designTokens.spacing[1]} ${designTokens.spacing[2.5]}`,
    fontSize: designTokens.typography.fontSize.xs,
    fontWeight: designTokens.typography.fontWeight.medium,
    borderRadius: designTokens.borderRadius.full,
    height: '1.5rem', // 24px
  },

  input: {
    height: '2.5rem', // 40px
    padding: `${designTokens.spacing[2]} ${designTokens.spacing[3]}`,
    fontSize: designTokens.typography.fontSize.base,
    borderRadius: designTokens.borderRadius.DEFAULT,
    borderWidth: '1px',
  },
} as const;

export type DesignTokens = typeof designTokens;
export type ComponentTokens = typeof componentTokens;

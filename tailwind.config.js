/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      screens: {
        xs: "375px",
        // ... existing breakpoints
      },
      fontSize: {
        // Responsive typography using clamp()
        // Format: [fontSize, { lineHeight, letterSpacing }]

        // Captions and small text (12px-14px)
        'xs': ['clamp(0.75rem, 0.7rem + 0.25vw, 0.875rem)', {
          lineHeight: '1.5',
          letterSpacing: '0.01em'
        }],

        // Body text (14px-16px on mobile, 16px-18px on desktop)
        'sm': ['clamp(0.875rem, 0.85rem + 0.125vw, 1rem)', {
          lineHeight: '1.5',
          letterSpacing: '0'
        }],
        'base': ['clamp(1rem, 0.95rem + 0.25vw, 1.125rem)', {
          lineHeight: '1.6',
          letterSpacing: '0'
        }],

        // Subheadings (16px-20px)
        'lg': ['clamp(1rem, 0.9rem + 0.5vw, 1.25rem)', {
          lineHeight: '1.5',
          letterSpacing: '-0.01em'
        }],

        // Headings
        'xl': ['clamp(1.25rem, 1.1rem + 0.75vw, 1.5rem)', {
          lineHeight: '1.4',
          letterSpacing: '-0.02em'
        }],
        '2xl': ['clamp(1.5rem, 1.3rem + 1vw, 1.875rem)', {
          lineHeight: '1.3',
          letterSpacing: '-0.02em'
        }],
        '3xl': ['clamp(1.875rem, 1.6rem + 1.375vw, 2.25rem)', {
          lineHeight: '1.25',
          letterSpacing: '-0.03em'
        }],
        '4xl': ['clamp(2.25rem, 1.9rem + 1.75vw, 3rem)', {
          lineHeight: '1.2',
          letterSpacing: '-0.03em'
        }],
      },
    },
  },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */

// "Eucalyptus & Linen" palette.
// Existing Tailwind colour names are re-pointed to calm ramps so every screen
// picks up the new look without touching logic.
const brand = {
  50: '#EDF5F2', 100: '#DCEBE6', 200: '#BCD8CF', 300: '#94BFB2', 400: '#74BAAD',
  500: '#4F9488', 600: '#2F6F66', 700: '#265A53', 800: '#1F4742', 900: '#18352F', 950: '#0F2421',
};
const dusk = {
  50: '#EEF2F8', 100: '#DCE5F1', 200: '#BECFE4', 300: '#98B2D3', 400: '#7794C0',
  500: '#5675A3', 600: '#455F87', 700: '#394C6C', 800: '#2E3D57', 900: '#232E42', 950: '#161D2B',
};
const success = {
  50: '#EEF6F0', 100: '#D9EBDF', 200: '#B6D8C2', 300: '#8DBFA1', 400: '#66A580',
  500: '#4A8C64', 600: '#3C7452', 700: '#315D43', 800: '#284A36', 900: '#1F3A2B', 950: '#12231A',
};
const danger = {
  50: '#FAEFED', 100: '#F4DCD8', 200: '#E9BBB5', 300: '#DB958D', 400: '#C9726A',
  500: '#B54B42', 600: '#9A3D35', 700: '#7E322C', 800: '#652A25', 900: '#4F211E', 950: '#2D100E',
};
const warning = {
  50: '#FBF4E4', 100: '#F5E6C3', 200: '#EBD08F', 300: '#DDB45B', 400: '#CE9A3B',
  500: '#B98425', 600: '#976A1D', 700: '#765119', 800: '#5C4016', 900: '#473214', 950: '#281B08',
};
const clay = {
  50: '#FAF0EB', 100: '#F6E5DD', 200: '#EDC9B9', 300: '#E3A98F', 400: '#D68768',
  500: '#C0694A', 600: '#A4553A', 700: '#84442F', 800: '#693929', 900: '#523024', 950: '#2E1810',
};
const mauve = {
  50: '#F4F0F5', 100: '#E8DFEA', 200: '#D2C0D7', 300: '#B79BBF', 400: '#9B77A5',
  500: '#805D8A', 600: '#674A70', 700: '#523B5A', 800: '#402F47', 900: '#31243A', 950: '#1D1422',
};
const blush = {
  50: '#FAF0F1', 100: '#F5E0E2', 200: '#EBC3C8', 300: '#DD9EA6', 400: '#CC7A85',
  500: '#B55C69', 600: '#984755', 700: '#7B3945', 800: '#612E38', 900: '#4B242C', 950: '#2B1318',
};
// Pine-tinted neutrals (replaces cold slate)
const slate = {
  50: '#F6F5F0', 100: '#ECEEE9', 200: '#DDE3DE', 300: '#C3CEC8', 400: '#93A39D',
  500: '#6B7C76', 600: '#53655F', 700: '#38494A', 800: '#223432', 900: '#172524', 950: '#0F1A19',
};

module.exports = {
  darkMode: 'class',
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand, clay, slate, gray: slate, zinc: slate, neutral: slate, stone: slate,
        blue: dusk, indigo: dusk, sky: dusk,
        teal: brand, cyan: brand,
        emerald: success, green: success, lime: success,
        red: danger, rose: danger,
        amber: warning, yellow: warning,
        orange: clay,
        purple: mauve, violet: mauve, fuchsia: mauve,
        pink: blush,
        kjit: {
          navy: '#0F1A19',
          blue: '#2F6F66',
          lightBlue: '#4F9488',
          gold: '#C0694A',
          goldHover: '#A4553A',
          accent: '#2F6F66',
          bg: '#F5F3EE',
          card: '#FFFFFF',
          text: '#172524',
          muted: '#53655F',
          border: '#DDE3DE',
        },
      },
      fontFamily: {
        sans: ['"Public Sans Variable"', '"Public Sans"', 'system-ui', 'sans-serif'],
        serif: ['"Source Serif 4 Variable"', '"Source Serif 4"', 'Georgia', 'serif'],
      },
      boxShadow: {
        sm: '0 1px 2px 0 rgb(23 37 36 / 0.05)',
        DEFAULT: '0 1px 3px 0 rgb(23 37 36 / 0.06), 0 1px 2px -1px rgb(23 37 36 / 0.05)',
        md: '0 2px 8px -2px rgb(23 37 36 / 0.08), 0 1px 3px -1px rgb(23 37 36 / 0.05)',
        lg: '0 8px 20px -6px rgb(23 37 36 / 0.10), 0 2px 6px -2px rgb(23 37 36 / 0.05)',
        xl: '0 12px 28px -8px rgb(23 37 36 / 0.12)',
        '2xl': '0 18px 40px -12px rgb(23 37 36 / 0.16)',
      },
    },
  },
  plugins: [],
}

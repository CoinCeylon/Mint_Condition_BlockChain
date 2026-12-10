/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  corePlugins: { preflight: false },
  theme: { extend: { colors: { ink: '#18243d', ivory: '#f7f6f1', slate: '#a8b5cc', charcoal: '#20232a', amber: '#d9a441' }, fontFamily: { sans: ['Poppins', 'sans-serif'] } } },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        background: '#0c0c0e',
        surface: '#131217',
        raised: '#1a1825',
        'border-subtle': '#1e1d24',
        'border-medium': '#2a2a2e',
        primary: '#a78bfa', // purple
        accent: '#f59e0b', // amber/gold
        workout: '#e879f9', // fuchsia/pink
        reading: '#60a5fa', // blue
        'deep-work': '#34d399', // green
        'tier-grinder': '#666666',
        'tier-focused': '#4ade80',
        'tier-dedicated': '#60a5fa',
        'tier-elite': '#a78bfa',
        'tier-legendary': '#f59e0b',
        'form-s': '#e879f9',
        'form-a': '#60a5fa',
        'form-b': '#34d399',
        'form-c': '#f59e0b',
        'form-d': '#f87171',
        'text-primary': '#f0eeff',
        'text-secondary': '#888888',
        'text-muted': '#555555',
      },
      fontFamily: {
        sans: ['System', 'sans-serif'],
        mono: ['SpaceMono-Regular', 'monospace'],
      }
    },
  },
  plugins: [],
}

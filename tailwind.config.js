tailwind.config = {
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        serif: ['Playfair Display', 'Georgia', 'serif'],
      },
      colors: {
        cream: '#FAF6F1',
        linen: '#F2EAE0',
        espresso: '#1E1815',
        roast: '#3B2F2A',
        caramel: '#B56E37',
        'caramel-dark': '#935627',
        muted: '#6E625B',
      },
      screens: {
        xs: '420px',
      },
      spacing: {
        'safe-top': 'env(safe-area-inset-top)',
        'safe-bottom': 'env(safe-area-inset-bottom)',
      }
    }
  }
};
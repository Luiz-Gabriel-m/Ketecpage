(function () {
  var saved = 'light';
  try {
    var stored = window.localStorage.getItem('ketec-theme');
    if (stored === 'dark' || stored === 'light') {
      saved = stored;
    }
  } catch (e) {}
  document.documentElement.setAttribute('data-theme', saved);
  document.documentElement.classList.toggle('dark', saved === 'dark');
  var metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', saved === 'dark' ? '#101D38' : '#F7FAFF');
  }
})();

window.tailwind = window.tailwind || {};
window.tailwind.config = {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        obsidian: 'rgb(var(--rgb-obsidian) / <alpha-value>)',
        surface: 'rgb(var(--rgb-surface) / <alpha-value>)',
        solar: 'rgb(var(--rgb-solar) / <alpha-value>)',
        solarglow: 'rgb(var(--rgb-solarglow) / <alpha-value>)',
        volt: 'rgb(var(--rgb-volt) / <alpha-value>)',
        cyanvolt: 'rgb(var(--rgb-cyanvolt) / <alpha-value>)',
        neonlime: 'rgb(var(--rgb-neonlime) / <alpha-value>)',
        pvblue: '#1E4A7A',
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
};

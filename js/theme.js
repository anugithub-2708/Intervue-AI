/* ========================================
   INTERVUE AI — Theme Manager
   Dark/Light mode toggle with smooth
   transitions and localStorage persistence.
   ======================================== */

const ThemeManager = {
  currentTheme: 'dark',

  /** Initialize theme from saved preference or system default */
  init() {
    // Check saved preference first
    const saved = StorageManager.get('theme', null);
    if (saved) {
      this.currentTheme = saved;
    } else {
      // Auto-detect system preference
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      this.currentTheme = prefersDark ? 'dark' : 'light';
    }
    this._apply();

    // Listen for system theme changes
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
      if (!StorageManager.has('theme')) {
        this.currentTheme = e.matches ? 'dark' : 'light';
        this._apply();
      }
    });
  },

  /** Toggle between dark and light mode */
  toggle() {
    this.currentTheme = this.currentTheme === 'dark' ? 'light' : 'dark';
    StorageManager.set('theme', this.currentTheme);
    this._apply();
    Toast.show(
      `${this.currentTheme === 'dark' ? '🌙 Dark' : '☀️ Light'} mode activated`,
      'info',
      2000
    );
  },

  /** Apply the current theme to the document */
  _apply() {
    const root = document.documentElement;

    // Enable transitions for smooth theme switch
    root.classList.add('theme-transitioning');

    // Set theme attribute
    root.setAttribute('data-theme', this.currentTheme);

    // Update theme toggle icon
    const toggleBtn = document.getElementById('theme-toggle');
    if (toggleBtn) {
      const icon = toggleBtn.querySelector('.theme-icon');
      if (icon) {
        icon.innerHTML = this.currentTheme === 'dark'
          ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`
          : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
      }
    }

    // Remove transition class after animation completes
    setTimeout(() => {
      root.classList.remove('theme-transitioning');
    }, 500);
  },

  /** Check if dark mode is active */
  isDark() {
    return this.currentTheme === 'dark';
  }
};

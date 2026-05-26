/* ========================================
   INTERVUE AI — Application Core
   Initialization, routing, keyboard
   shortcuts, and splash screen.
   ======================================== */

const App = {
  currentSection: 'dashboard',
  sections: ['dashboard', 'dsa', 'timer', 'questions', 'resume', 'analytics', 'productivity'],
  isInitialized: false,

  /** Boot the application */
  async boot() {
    // Show splash screen with loading animation
    this.showSplash();

    // Initialize core systems
    await this.initSystems();

    // Initialize all feature modules
    this.initModules();

    // Setup navigation
    this.setupNavigation();

    // Setup keyboard shortcuts
    this.setupKeyboardShortcuts();

    // Setup mobile menu
    this.setupMobileMenu();

    // Navigate to initial section
    this.navigate('dashboard');

    // Hide splash after everything is loaded
    setTimeout(() => this.hideSplash(), 2200);

    this.isInitialized = true;
  },

  /** Animated splash screen */
  showSplash() {
    const splash = document.getElementById('splash-screen');
    if (!splash) return;

    const loader = splash.querySelector('.splash-loader-bar');
    if (loader) {
      // Simulate loading progress
      let progress = 0;
      const steps = [
        { target: 30, delay: 200 },
        { target: 55, delay: 600 },
        { target: 75, delay: 1000 },
        { target: 90, delay: 1500 },
        { target: 100, delay: 1900 }
      ];

      steps.forEach(step => {
        setTimeout(() => {
          loader.style.width = step.target + '%';
        }, step.delay);
      });
    }
  },

  /** Hide splash screen */
  hideSplash() {
    const splash = document.getElementById('splash-screen');
    if (splash) {
      splash.classList.add('hidden');
      // Remove from DOM after transition
      setTimeout(() => splash.remove(), 600);
    }
  },

  /** Initialize core systems */
  async initSystems() {
    // Particles (background)
    Particles.init();

    // Theme (dark/light mode)
    ThemeManager.init();

    // Toast system
    Toast.init();
  },

  /** Initialize feature modules */
  initModules() {
    Dashboard.init();
    DSATracker.init();
    InterviewTimer.init();
    QuestionsModule.init();
    ResumeAnalyzer.init();
    Analytics.init();
    Productivity.init();
  },

  /** Section navigation */
  navigate(sectionId) {
    if (!this.sections.includes(sectionId)) return;

    // Hide all sections
    document.querySelectorAll('.section').forEach(s => {
      s.classList.remove('active');
    });

    // Show target section
    const target = document.getElementById(`section-${sectionId}`);
    if (target) {
      target.classList.add('active');
    }

    // Update sidebar active state
    document.querySelectorAll('.nav-item').forEach(item => {
      item.classList.remove('active');
    });
    const activeNav = document.querySelector(`.nav-item[data-section="${sectionId}"]`);
    if (activeNav) {
      activeNav.classList.add('active');
    }

    this.currentSection = sectionId;

    // Refresh section data when navigated to
    this.refreshSection(sectionId);

    // Close mobile menu
    this.closeMobileMenu();

    // Scroll to top of main content
    document.querySelector('.main-content')?.scrollTo(0, 0);
  },

  /** Refresh a section's data */
  refreshSection(sectionId) {
    switch (sectionId) {
      case 'dashboard':
        Dashboard.refresh();
        break;
      case 'analytics':
        Analytics.refresh();
        break;
      case 'dsa':
        DSATracker.render();
        break;
      case 'resume':
        ResumeAnalyzer.render();
        break;
    }
  },

  /** Setup sidebar navigation */
  setupNavigation() {
    document.querySelectorAll('.nav-item[data-section]').forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        this.navigate(item.dataset.section);
      });
    });

    // Theme toggle
    document.getElementById('theme-toggle')?.addEventListener('click', () => {
      ThemeManager.toggle();
    });
  },

  /** Keyboard shortcuts */
  setupKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
      // Don't trigger when typing in inputs
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable) {
        return;
      }

      const key = e.key.toLowerCase();

      switch (key) {
        case 'd':
          e.preventDefault();
          this.navigate('dashboard');
          Toast.info('📊 Dashboard', 1200);
          break;
        case 't':
          e.preventDefault();
          this.navigate('timer');
          Toast.info('⏱️ Timer', 1200);
          break;
        case 'q':
          e.preventDefault();
          this.navigate('questions');
          Toast.info('❓ Questions', 1200);
          break;
        case 'r':
          e.preventDefault();
          this.navigate('resume');
          Toast.info('📝 Resume', 1200);
          break;
        case 'n':
          e.preventDefault();
          this.navigate('productivity');
          Toast.info('📋 Productivity', 1200);
          break;
        case 'escape':
          // Close fullscreen timer
          if (InterviewTimer.isFullscreen) {
            InterviewTimer.toggleFullscreen();
          }
          // Close focus mode
          if (Productivity.focusRunning) {
            Productivity.stopFocusMode();
          }
          // Close mobile menu
          this.closeMobileMenu();
          break;
      }
    });
  },

  /** Mobile menu setup */
  setupMobileMenu() {
    const menuBtn = document.getElementById('mobile-menu-btn');
    const sidebar = document.querySelector('.sidebar');
    const overlay = document.getElementById('sidebar-overlay');

    menuBtn?.addEventListener('click', () => {
      sidebar?.classList.toggle('open');
      overlay?.classList.toggle('active');
    });

    overlay?.addEventListener('click', () => {
      this.closeMobileMenu();
    });
  },

  /** Close mobile menu */
  closeMobileMenu() {
    document.querySelector('.sidebar')?.classList.remove('open');
    document.getElementById('sidebar-overlay')?.classList.remove('active');
  }
};

/* ========================================
   Boot on DOM Ready
   ======================================== */
document.addEventListener('DOMContentLoaded', () => {
  App.boot();
});

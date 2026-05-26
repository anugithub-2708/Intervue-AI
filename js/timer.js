/* ========================================
   INTERVUE AI — Mock Interview Timer
   Countdown timer with multiple modes,
   circular SVG progress, sound alerts,
   fullscreen focus, and session history.
   ======================================== */

const InterviewTimer = {
  modes: [
    { id: 'technical', name: 'Technical Round', duration: 45, icon: '💻' },
    { id: 'hr', name: 'HR Round', duration: 20, icon: '🤝' },
    { id: 'coding', name: 'Coding Challenge', duration: 30, icon: '⚡' },
    { id: 'custom', name: 'Custom Timer', duration: 25, icon: '⏱️' }
  ],

  currentMode: 'technical',
  totalSeconds: 45 * 60,
  remainingSeconds: 45 * 60,
  isRunning: false,
  isPaused: false,
  intervalId: null,
  isFullscreen: false,

  /** Initialize the timer */
  init() {
    this.renderModes();
    this.renderTimer();
    this.renderHistory();
    this.bindEvents();
  },

  /** Render timer mode cards */
  renderModes() {
    const container = document.getElementById('timer-modes');
    if (!container) return;

    container.innerHTML = this.modes.map(mode => `
      <div class="timer-mode-card ${mode.id === this.currentMode ? 'active' : ''}" data-mode="${mode.id}">
        <div class="timer-mode-icon">${mode.icon}</div>
        <div class="timer-mode-title">${mode.name}</div>
        <div class="timer-mode-duration">${mode.duration} minutes</div>
      </div>
    `).join('');
  },

  /** Render the main timer display */
  renderTimer() {
    const container = document.getElementById('timer-display');
    if (!container) return;

    const circumference = 2 * Math.PI * 105;
    const progress = this.remainingSeconds / this.totalSeconds;
    const offset = circumference * (1 - progress);

    const mins = Math.floor(this.remainingSeconds / 60);
    const secs = this.remainingSeconds % 60;
    const timeStr = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

    const mode = this.modes.find(m => m.id === this.currentMode);

    container.innerHTML = `
      <div class="timer-circle">
        <svg viewBox="0 0 220 220">
          <defs>
            <linearGradient id="timerGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" style="stop-color:#00d4ff;stop-opacity:1" />
              <stop offset="100%" style="stop-color:#4d7cfe;stop-opacity:1" />
            </linearGradient>
          </defs>
          <circle class="timer-glow" cx="110" cy="110" r="105"
            stroke-dasharray="${circumference}"
            stroke-dashoffset="${offset}"/>
          <circle class="timer-bg" cx="110" cy="110" r="105"/>
          <circle class="timer-progress" cx="110" cy="110" r="105"
            stroke-dasharray="${circumference}"
            stroke-dashoffset="${offset}"/>
        </svg>
        <div class="timer-time-display">
          <div class="timer-time">${timeStr}</div>
          <div class="timer-label">${mode ? mode.name : 'Timer'}</div>
        </div>
      </div>
      <div class="timer-controls">
        ${!this.isRunning ? `
          <button class="timer-btn primary" id="timer-start">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
            Start
          </button>
        ` : `
          <button class="timer-btn ${this.isPaused ? 'primary' : ''}" id="timer-pause">
            ${this.isPaused ? `
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
              Resume
            ` : `
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
              Pause
            `}
          </button>
        `}
        <button class="timer-btn" id="timer-reset">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
          Reset
        </button>
        <button class="timer-btn" id="timer-fullscreen">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>
          Focus
        </button>
      </div>
      <div class="timer-custom">
        <label>Custom (min):</label>
        <input type="number" id="timer-custom-input" min="1" max="180" value="${this.modes.find(m => m.id === 'custom')?.duration || 25}" ${this.currentMode !== 'custom' ? 'disabled' : ''}>
      </div>
    `;
  },

  /** Render session history */
  renderHistory() {
    const container = document.getElementById('timer-history-list');
    if (!container) return;

    const sessions = StorageManager.get('timerSessions', []);
    const recent = sessions.slice(-10).reverse();

    if (recent.length === 0) {
      container.innerHTML = '<div class="history-empty">No sessions yet. Start your first mock interview!</div>';
      return;
    }

    container.innerHTML = recent.map(session => {
      const date = new Date(session.date);
      const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const timeStr = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
      return `
        <div class="history-item animate-fade-in">
          <div class="history-item-info">
            <span class="history-item-type">${session.mode}</span>
            <span class="history-item-date">${dateStr} · ${timeStr}</span>
          </div>
          <span class="history-item-duration">${session.duration} min</span>
        </div>
      `;
    }).join('');
  },

  /** Bind event handlers */
  bindEvents() {
    // Mode selection
    document.getElementById('timer-modes')?.addEventListener('click', (e) => {
      const card = e.target.closest('.timer-mode-card');
      if (!card || this.isRunning) return;

      this.currentMode = card.dataset.mode;
      const mode = this.modes.find(m => m.id === this.currentMode);
      this.totalSeconds = mode.duration * 60;
      this.remainingSeconds = this.totalSeconds;

      this.renderModes();
      this.renderTimer();
    });

    // Timer controls (delegated)
    document.getElementById('timer-display')?.addEventListener('click', (e) => {
      if (e.target.closest('#timer-start')) this.start();
      if (e.target.closest('#timer-pause')) this.togglePause();
      if (e.target.closest('#timer-reset')) this.reset();
      if (e.target.closest('#timer-fullscreen')) this.toggleFullscreen();
    });

    // Custom timer input
    document.getElementById('timer-display')?.addEventListener('change', (e) => {
      if (e.target.id === 'timer-custom-input' && !this.isRunning) {
        const mins = parseInt(e.target.value) || 25;
        const clamped = Math.max(1, Math.min(180, mins));
        this.modes.find(m => m.id === 'custom').duration = clamped;
        this.totalSeconds = clamped * 60;
        this.remainingSeconds = this.totalSeconds;
        this.renderTimer();
      }
    });

    // Fullscreen exit
    document.getElementById('fullscreen-exit')?.addEventListener('click', () => {
      this.toggleFullscreen();
    });
  },

  /** Start the timer */
  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.isPaused = false;
    this.renderTimer();
    StorageManager.recordActivity('interview', 1);

    this.intervalId = setInterval(() => {
      if (!this.isPaused) {
        this.remainingSeconds--;
        this.updateDisplay();

        // Warning at 5 minutes
        if (this.remainingSeconds === 300) {
          this.playAlert('warning');
          Toast.warning('5 minutes remaining!');
        }

        // Warning at 1 minute
        if (this.remainingSeconds === 60) {
          this.playAlert('warning');
          Toast.warning('1 minute remaining!');
        }

        // Timer complete
        if (this.remainingSeconds <= 0) {
          this.complete();
        }
      }
    }, 1000);
  },

  /** Toggle pause/resume */
  togglePause() {
    this.isPaused = !this.isPaused;
    this.renderTimer();
    Toast.info(this.isPaused ? 'Timer paused' : 'Timer resumed', 1500);
  },

  /** Reset the timer */
  reset() {
    clearInterval(this.intervalId);
    this.isRunning = false;
    this.isPaused = false;
    const mode = this.modes.find(m => m.id === this.currentMode);
    this.totalSeconds = mode.duration * 60;
    this.remainingSeconds = this.totalSeconds;
    this.renderTimer();
    Toast.info('Timer reset', 1500);
  },

  /** Update the timer display without full re-render */
  updateDisplay() {
    const circumference = 2 * Math.PI * 105;
    const progress = this.remainingSeconds / this.totalSeconds;
    const offset = circumference * (1 - progress);

    const mins = Math.floor(this.remainingSeconds / 60);
    const secs = this.remainingSeconds % 60;
    const timeStr = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

    // Update main display
    const timeEl = document.querySelector('#timer-display .timer-time');
    if (timeEl) timeEl.textContent = timeStr;

    const progressEl = document.querySelector('#timer-display .timer-progress');
    const glowEl = document.querySelector('#timer-display .timer-glow');
    if (progressEl) progressEl.setAttribute('stroke-dashoffset', offset);
    if (glowEl) glowEl.setAttribute('stroke-dashoffset', offset);

    // Update fullscreen display
    const fsTimeEl = document.querySelector('#timer-fullscreen .timer-time');
    if (fsTimeEl) fsTimeEl.textContent = timeStr;

    const fsProgressEl = document.querySelector('#timer-fullscreen .timer-progress');
    const fsGlowEl = document.querySelector('#timer-fullscreen .timer-glow');
    if (fsProgressEl) fsProgressEl.setAttribute('stroke-dashoffset', offset);
    if (fsGlowEl) fsGlowEl.setAttribute('stroke-dashoffset', offset);
  },

  /** Timer completed */
  complete() {
    clearInterval(this.intervalId);
    this.isRunning = false;
    this.playAlert('complete');

    const mode = this.modes.find(m => m.id === this.currentMode);

    // Save session
    const sessions = StorageManager.get('timerSessions', []);
    sessions.push({
      mode: mode.name,
      duration: mode.duration,
      date: new Date().toISOString()
    });
    StorageManager.set('timerSessions', sessions);

    Toast.success(`${mode.name} completed! Great job! 🎉`);
    this.renderTimer();
    this.renderHistory();

    // Exit fullscreen
    if (this.isFullscreen) this.toggleFullscreen();
  },

  /** Toggle fullscreen focus mode */
  toggleFullscreen() {
    this.isFullscreen = !this.isFullscreen;
    const el = document.getElementById('timer-fullscreen');
    if (!el) return;

    if (this.isFullscreen) {
      const circumference = 2 * Math.PI * 105;
      const progress = this.remainingSeconds / this.totalSeconds;
      const offset = circumference * (1 - progress);
      const mins = Math.floor(this.remainingSeconds / 60);
      const secs = this.remainingSeconds % 60;
      const timeStr = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
      const mode = this.modes.find(m => m.id === this.currentMode);

      el.innerHTML = `
        <button class="fullscreen-exit-btn" id="fullscreen-exit">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          Exit Focus Mode (ESC)
        </button>
        <div class="timer-circle">
          <svg viewBox="0 0 220 220">
            <defs>
              <linearGradient id="timerGradientFS" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" style="stop-color:#00d4ff" />
                <stop offset="100%" style="stop-color:#4d7cfe" />
              </linearGradient>
            </defs>
            <circle class="timer-glow" cx="110" cy="110" r="105"
              stroke="url(#timerGradientFS)"
              stroke-dasharray="${circumference}" stroke-dashoffset="${offset}"/>
            <circle class="timer-bg" cx="110" cy="110" r="105"/>
            <circle class="timer-progress" cx="110" cy="110" r="105"
              stroke="url(#timerGradientFS)"
              stroke-dasharray="${circumference}" stroke-dashoffset="${offset}"/>
          </svg>
          <div class="timer-time-display">
            <div class="timer-time">${timeStr}</div>
            <div class="timer-label">${mode ? mode.name : 'Timer'}</div>
          </div>
        </div>
      `;

      el.querySelector('#fullscreen-exit')?.addEventListener('click', () => this.toggleFullscreen());
      el.classList.add('active');
    } else {
      el.classList.remove('active');
    }
  },

  /** Play sound alerts using Web Audio API */
  playAlert(type) {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);

      if (type === 'warning') {
        oscillator.frequency.value = 880;
        oscillator.type = 'sine';
        gainNode.gain.setValueAtTime(0.15, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
        oscillator.start();
        oscillator.stop(ctx.currentTime + 0.5);
      } else if (type === 'complete') {
        oscillator.frequency.value = 523.25; // C5
        oscillator.type = 'sine';
        gainNode.gain.setValueAtTime(0.2, ctx.currentTime);

        // Play a pleasant chord progression
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.frequency.value = freq;
          osc.type = 'sine';
          gain.gain.setValueAtTime(0.12, ctx.currentTime + i * 0.15);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.15 + 0.6);
          osc.start(ctx.currentTime + i * 0.15);
          osc.stop(ctx.currentTime + i * 0.15 + 0.6);
        });

        oscillator.start();
        oscillator.stop(ctx.currentTime + 0.01);
      }
    } catch (e) {
      console.warn('Web Audio not supported:', e);
    }
  }
};

/* ========================================
   INTERVUE AI — Dashboard Module
   Dynamic welcome, stats, readiness meter,
   motivational insights, and streaks.
   ======================================== */

const Dashboard = {
  quotes: [
    "The only way to do great work is to love what you do. — Steve Jobs",
    "Code is like humor. When you have to explain it, it's bad. — Cory House",
    "First, solve the problem. Then, write the code. — John Johnson",
    "The best error message is the one that never shows up. — Thomas Fuchs",
    "It's not a bug — it's an undocumented feature. — Anonymous",
    "Simplicity is the soul of efficiency. — Austin Freeman",
    "Make it work, make it right, make it fast. — Kent Beck",
    "Programming isn't about what you know; it's about what you can figure out. — Chris Pine",
    "The most disastrous thing that you can ever learn is your first programming language. — Alan Kay",
    "Every great developer you know got there by solving problems they were unqualified to solve. — Patrick McKenzie",
    "Consistency is what transforms average into excellence. — Anonymous",
    "Your future self will thank you for the effort you put in today. — Anonymous",
    "Small daily improvements are the key to staggering long-term results. — Anonymous",
    "Don't watch the clock; do what it does. Keep going. — Sam Levenson",
    "Success is the sum of small efforts, repeated day in and day out. — Robert Collier"
  ],

  /** Initialize the dashboard */
  init() {
    this.renderWelcome();
    this.renderStats();
    this.renderReadinessMeter();
    this.renderInsights();
    this.renderProductivityRings();
  },

  /** Render welcome section with time-based greeting */
  renderWelcome() {
    const hour = new Date().getHours();
    let greeting, emoji;
    if (hour < 5) { greeting = 'Good Night'; emoji = '🌙'; }
    else if (hour < 12) { greeting = 'Good Morning'; emoji = '☀️'; }
    else if (hour < 17) { greeting = 'Good Afternoon'; emoji = '🌤️'; }
    else if (hour < 21) { greeting = 'Good Evening'; emoji = '🌆'; }
    else { greeting = 'Good Night'; emoji = '🌙'; }

    const name = StorageManager.get('userName', 'Developer');
    const dateStr = new Date().toLocaleDateString('en-US', {
      weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'
    });

    const el = document.getElementById('welcome-hero');
    if (el) {
      el.querySelector('.welcome-greeting').textContent = `${emoji} ${greeting}`;
      el.querySelector('.welcome-title').innerHTML = `Welcome back, <span class="highlight">${name}</span>`;
      el.querySelector('.welcome-subtitle').textContent = "Track your progress, practice interviews, and get placement-ready. Let's make today count.";
      el.querySelector('.welcome-date').textContent = dateStr;
    }
  },

  /** Render animated stat cards */
  renderStats() {
    const dsaData = StorageManager.get('dsaProgress', {});
    const totalSolved = Object.values(dsaData).reduce((sum, t) => sum + (t.solved || 0), 0);
    const streak = StorageManager.getStreak();
    const sessions = StorageManager.get('timerSessions', []);
    const totalStudyMins = sessions.reduce((sum, s) => sum + (s.duration || 0), 0);
    const questionsAnswered = StorageManager.get('questionsAnswered', 0);

    const stats = [
      { id: 'stat-problems', value: totalSolved, label: 'Problems Solved', icon: '⚡', color: 'cyan', trend: '+12%', trendDir: 'up', percent: Math.min(totalSolved / 300 * 100, 100) },
      { id: 'stat-streak', value: streak, label: 'Day Streak', icon: '🔥', color: 'orange', trend: streak > 0 ? 'Active' : 'Start!', trendDir: 'up', percent: Math.min(streak / 30 * 100, 100) },
      { id: 'stat-hours', value: Math.round(totalStudyMins / 60), label: 'Study Hours', icon: '📚', color: 'blue', trend: '+8%', trendDir: 'up', percent: Math.min(totalStudyMins / 600 * 100, 100) },
      { id: 'stat-questions', value: questionsAnswered, label: 'Questions Practiced', icon: '🎯', color: 'green', trend: '+15%', trendDir: 'up', percent: Math.min(questionsAnswered / 200 * 100, 100) }
    ];

    const grid = document.getElementById('stats-grid');
    if (!grid) return;
    grid.innerHTML = '';

    stats.forEach((stat, i) => {
      const card = document.createElement('div');
      card.className = 'stat-card hover-lift';
      card.style.animationDelay = `${i * 0.1}s`;
      card.innerHTML = `
        <div class="stat-card-header">
          <div class="stat-card-icon ${stat.color}">${stat.icon}</div>
          <div class="stat-card-trend ${stat.trendDir}">${stat.trend}</div>
        </div>
        <div class="stat-card-value" data-target="${stat.value}">0</div>
        <div class="stat-card-label">${stat.label}</div>
        <div class="stat-card-bar">
          <div class="stat-card-bar-fill ${stat.color}" style="width: 0%" data-width="${stat.percent}%"></div>
        </div>
      `;
      grid.appendChild(card);
    });

    // Animate counters and bars after a delay
    setTimeout(() => this.animateCounters(), 300);
    setTimeout(() => this.animateBars(), 500);
  },

  /** Animate counter values from 0 to target */
  animateCounters() {
    document.querySelectorAll('.stat-card-value[data-target]').forEach(el => {
      const target = parseInt(el.dataset.target) || 0;
      if (target === 0) { el.textContent = '0'; return; }
      const duration = 1200;
      const start = performance.now();

      const tick = (now) => {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        // Ease out cubic
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(target * eased);
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  },

  /** Animate progress bars */
  animateBars() {
    document.querySelectorAll('.stat-card-bar-fill[data-width]').forEach(el => {
      el.style.width = el.dataset.width;
    });
  },

  /** Render circular readiness meter */
  renderReadinessMeter() {
    const container = document.getElementById('readiness-meter');
    if (!container) return;

    // Calculate readiness score from various metrics
    const dsaData = StorageManager.get('dsaProgress', {});
    const totalSolved = Object.values(dsaData).reduce((sum, t) => sum + (t.solved || 0), 0);
    const resumeScore = StorageManager.get('resumeScore', 0);
    const questionsAnswered = StorageManager.get('questionsAnswered', 0);
    const sessions = StorageManager.get('timerSessions', []).length;

    const dsaScore = Math.min(totalSolved / 200 * 30, 30);
    const resumeScoreCalc = resumeScore / 100 * 25;
    const questionScore = Math.min(questionsAnswered / 100 * 25, 25);
    const practiceScore = Math.min(sessions / 20 * 20, 20);
    const readiness = Math.round(dsaScore + resumeScoreCalc + questionScore + practiceScore);

    const circumference = 2 * Math.PI * 45;
    const offset = circumference - (readiness / 100) * circumference;

    container.innerHTML = `
      <svg viewBox="0 0 100 100">
        <defs>
          <linearGradient id="readinessGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style="stop-color:#00d4ff;stop-opacity:1" />
            <stop offset="100%" style="stop-color:#4d7cfe;stop-opacity:1" />
          </linearGradient>
        </defs>
        <circle class="meter-bg" cx="50" cy="50" r="45"/>
        <circle class="meter-fill" cx="50" cy="50" r="45"
          stroke-dasharray="${circumference}"
          stroke-dashoffset="${circumference}"
          data-offset="${offset}"/>
      </svg>
      <div class="readiness-value">
        <div class="number" data-target="${readiness}">0</div>
        <div class="percent">%</div>
      </div>
    `;

    // Animate the circular progress
    setTimeout(() => {
      const fill = container.querySelector('.meter-fill');
      if (fill) fill.style.strokeDashoffset = offset;

      const num = container.querySelector('.number');
      if (num) {
        const target = parseInt(num.dataset.target);
        const start = performance.now();
        const tick = (now) => {
          const progress = Math.min((now - start) / 1500, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          num.textContent = Math.round(target * eased);
          if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }
    }, 600);

    // Render breakdown
    const breakdown = document.getElementById('readiness-breakdown');
    if (breakdown) {
      breakdown.innerHTML = `
        <div class="readiness-breakdown-item">
          <div class="value">${Math.round(dsaScore)}/30</div>
          <div class="label">DSA</div>
        </div>
        <div class="readiness-breakdown-item">
          <div class="value">${Math.round(resumeScoreCalc)}/25</div>
          <div class="label">Resume</div>
        </div>
        <div class="readiness-breakdown-item">
          <div class="value">${Math.round(questionScore)}/25</div>
          <div class="label">Theory</div>
        </div>
        <div class="readiness-breakdown-item">
          <div class="value">${Math.round(practiceScore)}/20</div>
          <div class="label">Practice</div>
        </div>
      `;
    }
  },

  /** Render motivational insights with typing effect */
  renderInsights() {
    const quoteEl = document.getElementById('insight-quote');
    if (!quoteEl) return;

    const randomQuote = this.quotes[Math.floor(Math.random() * this.quotes.length)];
    this.typeText(quoteEl, randomQuote, 30);

    // Render streak
    const streakEl = document.getElementById('dashboard-streak');
    if (streakEl) {
      const streak = StorageManager.getStreak();
      streakEl.querySelector('.streak-count').textContent = `${streak} days`;
      streakEl.querySelector('.streak-label').textContent = streak > 0 ? 'Keep the fire alive!' : 'Start your streak today!';
    }
  },

  /** Typing animation effect */
  typeText(element, text, speed = 30) {
    element.innerHTML = '';
    let i = 0;
    const cursor = document.createElement('span');
    cursor.className = 'insight-typing-cursor';

    const type = () => {
      if (i < text.length) {
        element.textContent = text.substring(0, i + 1);
        element.appendChild(cursor);
        i++;
        setTimeout(type, speed);
      } else {
        // Remove cursor after a delay
        setTimeout(() => cursor.remove(), 2000);
      }
    };
    type();
  },

  /** Render mini productivity rings */
  renderProductivityRings() {
    const container = document.getElementById('productivity-rings');
    if (!container) return;

    const activities = StorageManager.getActivities(1);
    const today = StorageManager.today();
    const todayData = activities[today] || {};

    const rings = [
      { label: 'Coding', value: todayData.coding || 0, max: 10, color: '#00d4ff' },
      { label: 'Study', value: todayData.study || 0, max: 5, color: '#4d7cfe' },
      { label: 'Practice', value: todayData.interview || 0, max: 3, color: '#00e676' }
    ];

    container.innerHTML = rings.map(ring => {
      const percent = Math.min(ring.value / ring.max * 100, 100);
      const circumference = 2 * Math.PI * 12;
      const offset = circumference - (percent / 100) * circumference;
      return `
        <div class="mini-ring">
          <svg viewBox="0 0 32 32">
            <circle class="ring-bg" cx="16" cy="16" r="12"/>
            <circle class="ring-fill" cx="16" cy="16" r="12"
              stroke="${ring.color}"
              stroke-dasharray="${circumference}"
              stroke-dashoffset="${offset}"
              transform="rotate(-90 16 16)"/>
          </svg>
          <div>
            <div class="mini-ring-value">${ring.value}/${ring.max}</div>
            <div class="mini-ring-label">${ring.label}</div>
          </div>
        </div>
      `;
    }).join('');
  },

  /** Refresh dashboard data */
  refresh() {
    this.renderStats();
    this.renderReadinessMeter();
    this.renderProductivityRings();
  }
};

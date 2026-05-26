/* ========================================
   INTERVUE AI — Analytics Module
   Canvas-based charts, GitHub-style heatmap,
   streak tracking, and weekly consistency.
   ======================================== */

const Analytics = {
  /** Initialize analytics */
  init() {
    this.renderMetrics();
    this.renderWeeklyChart();
    this.renderStudyHoursChart();
    this.renderHeatmap();
    this.renderStreak();
  },

  /** Render top metric cards */
  renderMetrics() {
    const dsaData = StorageManager.get('dsaProgress', {});
    const totalSolved = Object.values(dsaData).reduce((sum, t) => sum + (t.solved || 0), 0);
    const streak = StorageManager.getStreak();
    const sessions = StorageManager.get('timerSessions', []);
    const totalHours = Math.round(sessions.reduce((sum, s) => sum + (s.duration || 0), 0) / 60);
    const questionsAnswered = StorageManager.get('questionsAnswered', 0);

    const metrics = [
      { value: totalSolved, label: 'Problems Solved', color: 'cyan' },
      { value: streak, label: 'Day Streak', color: 'orange' },
      { value: totalHours, label: 'Study Hours', color: 'blue' },
      { value: questionsAnswered, label: 'Questions Practiced', color: 'green' },
      { value: sessions.length, label: 'Mock Sessions', color: 'cyan' }
    ];

    const container = document.getElementById('analytics-metrics');
    if (!container) return;

    container.innerHTML = metrics.map((m, i) => `
      <div class="metric-card hover-lift animate-fade-in-up" style="animation-delay: ${i * 0.08}s">
        <div class="metric-card-value ${m.color}" data-target="${m.value}">0</div>
        <div class="metric-card-label">${m.label}</div>
      </div>
    `).join('');

    // Animate counters
    setTimeout(() => {
      container.querySelectorAll('[data-target]').forEach(el => {
        const target = parseInt(el.dataset.target) || 0;
        if (target === 0) { el.textContent = '0'; return; }
        const start = performance.now();
        const tick = (now) => {
          const progress = Math.min((now - start) / 1000, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          el.textContent = Math.round(target * eased);
          if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
    }, 300);
  },

  /** Render weekly coding consistency bar chart */
  renderWeeklyChart() {
    const canvas = document.getElementById('weekly-chart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = 200 * dpr;
    canvas.style.width = rect.width + 'px';
    canvas.style.height = '200px';
    ctx.scale(dpr, dpr);

    const w = rect.width;
    const h = 200;
    const padding = { top: 20, right: 20, bottom: 30, left: 40 };
    const chartW = w - padding.left - padding.right;
    const chartH = h - padding.top - padding.bottom;

    // Get last 7 days of data
    const activities = StorageManager.getActivities(7);
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const data = [];
    const now = new Date();

    for (let i = 6; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const key = date.toISOString().split('T')[0];
      const activity = activities[key] || {};
      data.push({
        label: days[date.getDay()],
        value: (activity.coding || 0) + (activity.study || 0) + (activity.interview || 0)
      });
    }

    const maxVal = Math.max(...data.map(d => d.value), 5);
    const barWidth = chartW / data.length * 0.6;
    const gap = chartW / data.length;

    // Clear
    ctx.clearRect(0, 0, w, h);

    // Draw grid lines
    const gridStyle = getComputedStyle(document.documentElement).getPropertyValue('--text-muted').trim() || '#5e5e72';
    ctx.strokeStyle = 'rgba(255,255,255,0.04)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = padding.top + (chartH / 4) * i;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(w - padding.right, y);
      ctx.stroke();
    }

    // Draw bars with animation
    const drawBars = (progress) => {
      ctx.clearRect(padding.left, padding.top, chartW, chartH);

      // Redraw grid
      ctx.strokeStyle = 'rgba(255,255,255,0.04)';
      for (let i = 0; i <= 4; i++) {
        const y = padding.top + (chartH / 4) * i;
        ctx.beginPath();
        ctx.moveTo(padding.left, y);
        ctx.lineTo(w - padding.right, y);
        ctx.stroke();
      }

      data.forEach((d, i) => {
        const x = padding.left + gap * i + (gap - barWidth) / 2;
        const barH = (d.value / maxVal) * chartH * progress;
        const y = padding.top + chartH - barH;

        // Gradient bar
        const gradient = ctx.createLinearGradient(x, y, x, padding.top + chartH);
        gradient.addColorStop(0, 'rgba(0, 212, 255, 0.8)');
        gradient.addColorStop(1, 'rgba(77, 124, 254, 0.4)');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        // Rounded top corners
        const radius = 4;
        ctx.moveTo(x + radius, y);
        ctx.lineTo(x + barWidth - radius, y);
        ctx.quadraticCurveTo(x + barWidth, y, x + barWidth, y + radius);
        ctx.lineTo(x + barWidth, padding.top + chartH);
        ctx.lineTo(x, padding.top + chartH);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
        ctx.fill();
      });
    };

    // Draw Y-axis labels
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.font = '10px Inter, sans-serif';
    ctx.textAlign = 'right';
    for (let i = 0; i <= 4; i++) {
      const y = padding.top + (chartH / 4) * i;
      const val = Math.round(maxVal - (maxVal / 4) * i);
      ctx.fillText(val, padding.left - 8, y + 4);
    }

    // Draw X-axis labels
    ctx.textAlign = 'center';
    data.forEach((d, i) => {
      const x = padding.left + gap * i + gap / 2;
      ctx.fillText(d.label, x, h - 8);
    });

    // Animate
    const startTime = performance.now();
    const animate = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / 800, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      drawBars(eased);
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  },

  /** Render study hours line chart */
  renderStudyHoursChart() {
    const canvas = document.getElementById('study-chart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = 200 * dpr;
    canvas.style.width = rect.width + 'px';
    canvas.style.height = '200px';
    ctx.scale(dpr, dpr);

    const w = rect.width;
    const h = 200;
    const padding = { top: 20, right: 20, bottom: 30, left: 40 };
    const chartW = w - padding.left - padding.right;
    const chartH = h - padding.top - padding.bottom;

    // Generate data for last 7 days
    const activities = StorageManager.getActivities(7);
    const data = [];
    const now = new Date();

    for (let i = 6; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const key = date.toISOString().split('T')[0];
      const activity = activities[key] || {};
      data.push((activity.study || 0) + (activity.coding || 0));
    }

    const maxVal = Math.max(...data, 5);

    // Clear
    ctx.clearRect(0, 0, w, h);

    // Grid
    ctx.strokeStyle = 'rgba(255,255,255,0.04)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = padding.top + (chartH / 4) * i;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(w - padding.right, y);
      ctx.stroke();
    }

    // Y labels
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.font = '10px Inter, sans-serif';
    ctx.textAlign = 'right';
    for (let i = 0; i <= 4; i++) {
      const y = padding.top + (chartH / 4) * i;
      ctx.fillText(Math.round(maxVal - (maxVal / 4) * i), padding.left - 8, y + 4);
    }

    // X labels
    const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    ctx.textAlign = 'center';
    data.forEach((_, i) => {
      const date = new Date(now);
      date.setDate(date.getDate() - (6 - i));
      const x = padding.left + (chartW / (data.length - 1)) * i;
      ctx.fillText(dayLabels[date.getDay()], x, h - 8);
    });

    // Draw animated line + area
    const drawLine = (progress) => {
      const points = data.map((val, i) => ({
        x: padding.left + (chartW / (data.length - 1)) * i,
        y: padding.top + chartH - (val / maxVal * chartH) * progress
      }));

      // Area fill
      const gradient = ctx.createLinearGradient(0, padding.top, 0, padding.top + chartH);
      gradient.addColorStop(0, 'rgba(0, 212, 255, 0.15)');
      gradient.addColorStop(1, 'rgba(0, 212, 255, 0.01)');

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.moveTo(points[0].x, padding.top + chartH);
      points.forEach(p => ctx.lineTo(p.x, p.y));
      ctx.lineTo(points[points.length - 1].x, padding.top + chartH);
      ctx.closePath();
      ctx.fill();

      // Line
      ctx.strokeStyle = '#00d4ff';
      ctx.lineWidth = 2;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      points.forEach((p, i) => {
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.stroke();

      // Dots
      points.forEach(p => {
        ctx.fillStyle = '#0a0a0f';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#00d4ff';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
        ctx.fill();
      });
    };

    const startTime = performance.now();
    const animate = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / 800, 1);
      const eased = 1 - Math.pow(1 - progress, 3);

      ctx.clearRect(padding.left - 1, padding.top - 1, chartW + 2, chartH + 2);

      // Redraw grid
      ctx.strokeStyle = 'rgba(255,255,255,0.04)';
      ctx.lineWidth = 1;
      for (let i = 0; i <= 4; i++) {
        const y = padding.top + (chartH / 4) * i;
        ctx.beginPath();
        ctx.moveTo(padding.left, y);
        ctx.lineTo(w - padding.right, y);
        ctx.stroke();
      }

      drawLine(eased);
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  },

  /** Render GitHub-style heatmap */
  renderHeatmap() {
    const container = document.getElementById('heatmap-grid');
    if (!container) return;

    const activities = StorageManager.getActivities(365);
    const cells = [];
    const now = new Date();

    // Build month labels
    const monthsContainer = document.getElementById('heatmap-months');
    if (monthsContainer) {
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      // Show last 12 months
      const monthLabels = [];
      for (let i = 11; i >= 0; i--) {
        const date = new Date(now);
        date.setMonth(date.getMonth() - i);
        monthLabels.push(months[date.getMonth()]);
      }
      monthsContainer.innerHTML = monthLabels.map(m => `<span class="heatmap-month">${m}</span>`).join('');
    }

    // Generate cells for last 364 days (52 weeks)
    for (let week = 51; week >= 0; week--) {
      for (let day = 0; day < 7; day++) {
        const daysAgo = week * 7 + (6 - day);
        const date = new Date(now);
        date.setDate(date.getDate() - daysAgo);
        const key = date.toISOString().split('T')[0];
        const activity = activities[key] || {};
        const total = Object.values(activity).reduce((sum, v) => sum + v, 0);

        let level = 0;
        if (total >= 10) level = 4;
        else if (total >= 6) level = 3;
        else if (total >= 3) level = 2;
        else if (total >= 1) level = 1;

        cells.push(`<div class="heatmap-cell level-${level}" title="${key}: ${total} activities" data-date="${key}"></div>`);
      }
    }

    container.innerHTML = cells.join('');

    // Stagger appearance animation
    const allCells = container.querySelectorAll('.heatmap-cell');
    allCells.forEach((cell, i) => {
      cell.style.opacity = '0';
      cell.style.transform = 'scale(0)';
      setTimeout(() => {
        cell.style.transition = 'all 0.15s ease';
        cell.style.opacity = '1';
        cell.style.transform = 'scale(1)';
      }, Math.min(i * 2, 800));
    });

    // Render legend
    const legend = document.getElementById('heatmap-legend');
    if (legend) {
      legend.innerHTML = `
        <span class="heatmap-legend-label">Less</span>
        <div class="heatmap-legend-cell" style="background: rgba(255,255,255,0.04)"></div>
        <div class="heatmap-legend-cell" style="background: rgba(0,212,255,0.15)"></div>
        <div class="heatmap-legend-cell" style="background: rgba(0,212,255,0.30)"></div>
        <div class="heatmap-legend-cell" style="background: rgba(0,212,255,0.50)"></div>
        <div class="heatmap-legend-cell" style="background: rgba(0,212,255,0.75)"></div>
        <span class="heatmap-legend-label">More</span>
      `;
    }
  },

  /** Render streak card */
  renderStreak() {
    const streak = StorageManager.getStreak();
    const bestStreak = StorageManager.get('bestStreak', 0);

    if (streak > bestStreak) {
      StorageManager.set('bestStreak', streak);
    }

    const streakCount = document.getElementById('streak-count');
    const streakBest = document.getElementById('streak-best');

    if (streakCount) streakCount.textContent = streak;
    if (streakBest) streakBest.textContent = StorageManager.get('bestStreak', 0);
  },

  /** Refresh all analytics */
  refresh() {
    this.init();
  }
};

/* ========================================
   INTERVUE AI — Productivity Tools
   Daily goals, notes, reminders, task
   manager, and focus mode.
   ======================================== */

const Productivity = {
  focusInterval: null,
  focusSeconds: 0,
  focusRunning: false,

  /** Initialize */
  init() {
    this.renderGoals();
    this.renderNotes();
    this.renderTasks();
    this.renderReminders();
    this.bindEvents();
  },

  /* ====== DAILY GOALS ====== */

  renderGoals() {
    const container = document.getElementById('goals-list');
    if (!container) return;

    const goals = StorageManager.get('dailyGoals', []);
    const countBadge = document.querySelector('#goals-card .count-badge');
    if (countBadge) {
      const completed = goals.filter(g => g.done).length;
      countBadge.textContent = `${completed}/${goals.length}`;
    }

    if (goals.length === 0) {
      container.innerHTML = '<div class="task-empty"><div class="task-empty-icon">🎯</div>Set your daily goals to stay focused.</div>';
      return;
    }

    container.innerHTML = goals.map((goal, i) => `
      <div class="task-item ${goal.done ? 'completed' : ''}" data-index="${i}" data-type="goal">
        <div class="task-checkbox" data-action="toggle">
          ${goal.done ? '<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>' : ''}
        </div>
        <span class="task-text">${this.escapeHtml(goal.text)}</span>
        <button class="task-delete" data-action="delete" title="Delete">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>
    `).join('');
  },

  addGoal(text) {
    if (!text.trim()) return;
    const goals = StorageManager.get('dailyGoals', []);
    goals.push({ text: text.trim(), done: false, date: new Date().toISOString() });
    StorageManager.set('dailyGoals', goals);
    this.renderGoals();
    Toast.success('Goal added!', 1500);
  },

  toggleGoal(index) {
    const goals = StorageManager.get('dailyGoals', []);
    if (goals[index]) {
      goals[index].done = !goals[index].done;
      StorageManager.set('dailyGoals', goals);
      if (goals[index].done) StorageManager.recordActivity('study', 1);
      this.renderGoals();
    }
  },

  deleteGoal(index) {
    const goals = StorageManager.get('dailyGoals', []);
    goals.splice(index, 1);
    StorageManager.set('dailyGoals', goals);
    this.renderGoals();
  },

  /* ====== TASK MANAGER ====== */

  renderTasks() {
    const container = document.getElementById('tasks-list');
    if (!container) return;

    const tasks = StorageManager.get('tasks', []);
    const countBadge = document.querySelector('#tasks-card .count-badge');
    if (countBadge) {
      const completed = tasks.filter(t => t.done).length;
      countBadge.textContent = `${completed}/${tasks.length}`;
    }

    if (tasks.length === 0) {
      container.innerHTML = '<div class="task-empty"><div class="task-empty-icon">✅</div>No tasks yet. Add one to get started.</div>';
      return;
    }

    container.innerHTML = tasks.map((task, i) => `
      <div class="task-item ${task.done ? 'completed' : ''}" data-index="${i}" data-type="task">
        <div class="task-checkbox" data-action="toggle">
          ${task.done ? '<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>' : ''}
        </div>
        <span class="task-text">${this.escapeHtml(task.text)}</span>
        <button class="task-delete" data-action="delete" title="Delete">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>
    `).join('');
  },

  addTask(text) {
    if (!text.trim()) return;
    const tasks = StorageManager.get('tasks', []);
    tasks.push({ text: text.trim(), done: false, date: new Date().toISOString() });
    StorageManager.set('tasks', tasks);
    this.renderTasks();
    Toast.success('Task added!', 1500);
  },

  toggleTask(index) {
    const tasks = StorageManager.get('tasks', []);
    if (tasks[index]) {
      tasks[index].done = !tasks[index].done;
      StorageManager.set('tasks', tasks);
      this.renderTasks();
    }
  },

  deleteTask(index) {
    const tasks = StorageManager.get('tasks', []);
    tasks.splice(index, 1);
    StorageManager.set('tasks', tasks);
    this.renderTasks();
  },

  /* ====== NOTES ====== */

  renderNotes() {
    const textarea = document.getElementById('notes-textarea');
    if (!textarea) return;

    const notes = StorageManager.get('notes', '');
    textarea.value = notes;

    const charCount = document.getElementById('notes-char-count');
    if (charCount) charCount.textContent = `${notes.length} characters`;
  },

  saveNotes() {
    const textarea = document.getElementById('notes-textarea');
    if (!textarea) return;

    StorageManager.set('notes', textarea.value);
    const btn = document.getElementById('notes-save-btn');
    if (btn) {
      btn.classList.add('saved');
      btn.textContent = '✓ Saved';
      setTimeout(() => {
        btn.classList.remove('saved');
        btn.textContent = 'Save';
      }, 2000);
    }
  },

  /* ====== REMINDERS ====== */

  renderReminders() {
    const container = document.getElementById('reminders-list');
    if (!container) return;

    const reminders = StorageManager.get('reminders', []);

    if (reminders.length === 0) {
      container.innerHTML = '<div class="task-empty"><div class="task-empty-icon">🔔</div>No reminders set.</div>';
      return;
    }

    container.innerHTML = reminders.map((rem, i) => `
      <div class="reminder-item" data-index="${i}">
        <div class="reminder-icon">🔔</div>
        <div class="reminder-content">
          <div class="reminder-text">${this.escapeHtml(rem.text)}</div>
          <div class="reminder-time">${new Date(rem.date).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</div>
        </div>
        <button class="reminder-delete" data-action="delete-reminder" title="Delete">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>
    `).join('');
  },

  addReminder(text) {
    if (!text.trim()) return;
    const reminders = StorageManager.get('reminders', []);
    reminders.push({ text: text.trim(), date: new Date().toISOString() });
    StorageManager.set('reminders', reminders);
    this.renderReminders();
    Toast.info('Reminder added!', 1500);
  },

  deleteReminder(index) {
    const reminders = StorageManager.get('reminders', []);
    reminders.splice(index, 1);
    StorageManager.set('reminders', reminders);
    this.renderReminders();
  },

  /* ====== FOCUS MODE ====== */

  startFocusMode() {
    const overlay = document.getElementById('focus-overlay');
    if (!overlay) return;

    overlay.classList.add('active');
    this.focusSeconds = 0;
    this.focusRunning = true;

    this.focusInterval = setInterval(() => {
      if (this.focusRunning) {
        this.focusSeconds++;
        this.updateFocusDisplay();
      }
    }, 1000);

    Toast.info('Focus mode activated. Stay concentrated! 🎯', 2000);
  },

  updateFocusDisplay() {
    const display = document.getElementById('focus-timer-display');
    if (!display) return;

    const hrs = Math.floor(this.focusSeconds / 3600);
    const mins = Math.floor((this.focusSeconds % 3600) / 60);
    const secs = this.focusSeconds % 60;
    display.textContent = `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  },

  stopFocusMode() {
    clearInterval(this.focusInterval);
    this.focusRunning = false;

    const overlay = document.getElementById('focus-overlay');
    if (overlay) overlay.classList.remove('active');

    if (this.focusSeconds > 60) {
      const mins = Math.round(this.focusSeconds / 60);
      StorageManager.recordActivity('study', mins);
      Toast.success(`Focus session: ${mins} minutes! Great work! 🎉`, 3000);
    }
  },

  /* ====== EVENT BINDING ====== */

  bindEvents() {
    // Goals
    document.getElementById('add-goal-btn')?.addEventListener('click', () => {
      const input = document.getElementById('goal-input');
      if (input) { this.addGoal(input.value); input.value = ''; }
    });
    document.getElementById('goal-input')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        this.addGoal(e.target.value);
        e.target.value = '';
      }
    });

    // Tasks
    document.getElementById('add-task-btn')?.addEventListener('click', () => {
      const input = document.getElementById('task-input');
      if (input) { this.addTask(input.value); input.value = ''; }
    });
    document.getElementById('task-input')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        this.addTask(e.target.value);
        e.target.value = '';
      }
    });

    // Reminders
    document.getElementById('add-reminder-btn')?.addEventListener('click', () => {
      const input = document.getElementById('reminder-input');
      if (input) { this.addReminder(input.value); input.value = ''; }
    });
    document.getElementById('reminder-input')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        this.addReminder(e.target.value);
        e.target.value = '';
      }
    });

    // Goals list (delegated)
    document.getElementById('goals-list')?.addEventListener('click', (e) => {
      const item = e.target.closest('.task-item');
      if (!item) return;
      const index = parseInt(item.dataset.index);

      if (e.target.closest('[data-action="toggle"]')) this.toggleGoal(index);
      if (e.target.closest('[data-action="delete"]')) this.deleteGoal(index);
    });

    // Tasks list (delegated)
    document.getElementById('tasks-list')?.addEventListener('click', (e) => {
      const item = e.target.closest('.task-item');
      if (!item) return;
      const index = parseInt(item.dataset.index);

      if (e.target.closest('[data-action="toggle"]')) this.toggleTask(index);
      if (e.target.closest('[data-action="delete"]')) this.deleteTask(index);
    });

    // Reminders list (delegated)
    document.getElementById('reminders-list')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action="delete-reminder"]');
      if (!btn) return;
      const item = btn.closest('.reminder-item');
      if (item) this.deleteReminder(parseInt(item.dataset.index));
    });

    // Notes
    document.getElementById('notes-textarea')?.addEventListener('input', (e) => {
      const charCount = document.getElementById('notes-char-count');
      if (charCount) charCount.textContent = `${e.target.value.length} characters`;
    });
    document.getElementById('notes-save-btn')?.addEventListener('click', () => this.saveNotes());
    // Auto-save notes on blur
    document.getElementById('notes-textarea')?.addEventListener('blur', () => this.saveNotes());

    // Focus mode
    document.getElementById('focus-mode-trigger')?.addEventListener('click', () => this.startFocusMode());
    document.getElementById('focus-exit-btn')?.addEventListener('click', () => this.stopFocusMode());
  },

  /** Escape HTML to prevent XSS */
  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
};

/* ========================================
   INTERVUE AI — DSA Progress Tracker
   Topic roadmap, problem tracking, filters,
   progress visualization, and persistence.
   ======================================== */

const DSATracker = {
  topics: [
    { id: 'arrays', name: 'Arrays & Hashing', icon: '📊', total: 30, desc: 'Foundation of problem solving' },
    { id: 'strings', name: 'Strings', icon: '🔤', total: 20, desc: 'Pattern matching & manipulation' },
    { id: 'linkedlist', name: 'Linked Lists', icon: '🔗', total: 18, desc: 'Pointer manipulation & cycles' },
    { id: 'stacks', name: 'Stacks & Queues', icon: '📚', total: 15, desc: 'LIFO/FIFO operations' },
    { id: 'trees', name: 'Trees & BST', icon: '🌳', total: 25, desc: 'Traversals, depth & balancing' },
    { id: 'graphs', name: 'Graphs', icon: '🕸️', total: 22, desc: 'BFS, DFS, shortest paths' },
    { id: 'dp', name: 'Dynamic Programming', icon: '🧩', total: 28, desc: 'Optimal substructure & memoization' },
    { id: 'greedy', name: 'Greedy Algorithms', icon: '🎯', total: 15, desc: 'Local optimal choices' },
    { id: 'backtrack', name: 'Backtracking', icon: '🔄', total: 12, desc: 'Exhaustive search with pruning' },
    { id: 'sorting', name: 'Sorting & Searching', icon: '🔍', total: 18, desc: 'Comparison & non-comparison sorts' },
    { id: 'heap', name: 'Heaps & Priority Queue', icon: '⛰️', total: 12, desc: 'Min/Max heaps, top-K problems' },
    { id: 'trie', name: 'Tries & Advanced', icon: '🌐', total: 10, desc: 'Prefix trees, segment trees' },
    { id: 'bitmanip', name: 'Bit Manipulation', icon: '💻', total: 10, desc: 'Binary operations & tricks' },
    { id: 'recursion', name: 'Recursion', icon: '🔁', total: 15, desc: 'Base cases & recursive thinking' },
    { id: 'math', name: 'Math & Number Theory', icon: '🔢', total: 12, desc: 'Primes, GCD, modular arithmetic' },
    { id: 'slidingwindow', name: 'Sliding Window', icon: '🪟', total: 12, desc: 'Subarray & substring patterns' }
  ],

  currentFilter: 'all',

  /** Initialize the DSA tracker */
  init() {
    this.render();
    this.bindEvents();
  },

  /** Get progress data from storage */
  getProgress() {
    return StorageManager.get('dsaProgress', {});
  },

  /** Save progress data */
  saveProgress(data) {
    StorageManager.set('dsaProgress', data);
  },

  /** Render the full DSA section */
  render() {
    this.renderOverallProgress();
    this.renderTopics();
  },

  /** Render overall progress bar */
  renderOverallProgress() {
    const progress = this.getProgress();
    let totalSolved = 0, totalProblems = 0;
    let easySolved = 0, mediumSolved = 0, hardSolved = 0;

    this.topics.forEach(topic => {
      const tp = progress[topic.id] || {};
      totalSolved += (tp.solved || 0);
      totalProblems += topic.total;
      easySolved += (tp.easy || 0);
      mediumSolved += (tp.medium || 0);
      hardSolved += (tp.hard || 0);
    });

    const percent = totalProblems > 0 ? Math.round(totalSolved / totalProblems * 100) : 0;

    const el = document.getElementById('dsa-overall');
    if (!el) return;

    el.querySelector('.dsa-overall-count').textContent = `${totalSolved} / ${totalProblems} (${percent}%)`;

    const bar = el.querySelector('.dsa-overall-bar-fill');
    if (bar) {
      setTimeout(() => bar.style.width = percent + '%', 200);
    }

    const statsEl = el.querySelector('.dsa-difficulty-stats');
    if (statsEl) {
      statsEl.innerHTML = `
        <div class="dsa-diff-stat"><span class="dsa-diff-dot easy"></span><span>Easy</span><strong>${easySolved}</strong></div>
        <div class="dsa-diff-stat"><span class="dsa-diff-dot medium"></span><span>Medium</span><strong>${mediumSolved}</strong></div>
        <div class="dsa-diff-stat"><span class="dsa-diff-dot hard"></span><span>Hard</span><strong>${hardSolved}</strong></div>
      `;
    }
  },

  /** Render topic cards with current filter */
  renderTopics() {
    const progress = this.getProgress();
    const grid = document.getElementById('dsa-topics-grid');
    if (!grid) return;

    grid.innerHTML = '';

    this.topics.forEach((topic, index) => {
      const tp = progress[topic.id] || { solved: 0, easy: 0, medium: 0, hard: 0 };
      const percent = Math.round((tp.solved || 0) / topic.total * 100);

      // Apply filter
      if (this.currentFilter !== 'all') {
        const diffCount = tp[this.currentFilter] || 0;
        if (diffCount === 0 && tp.solved > 0) return;
      }

      let status, statusClass;
      if (percent >= 100) { status = 'Completed'; statusClass = 'completed'; }
      else if (percent > 0) { status = 'In Progress'; statusClass = 'in-progress'; }
      else { status = 'Not Started'; statusClass = 'not-started'; }

      const card = document.createElement('div');
      card.className = 'topic-card hover-glow animate-fade-in-up';
      card.style.animationDelay = `${index * 0.05}s`;
      card.dataset.topicId = topic.id;

      card.innerHTML = `
        <div class="topic-card-header">
          <span class="topic-card-icon">${topic.icon}</span>
          <span class="topic-card-status ${statusClass}">${status}</span>
        </div>
        <div class="topic-card-title">${topic.name}</div>
        <div class="topic-card-subtitle">${topic.desc}</div>
        <div class="topic-progress">
          <div class="topic-progress-header">
            <span class="topic-progress-label">Progress</span>
            <span class="topic-progress-value">${tp.solved || 0}/${topic.total}</span>
          </div>
          <div class="topic-progress-bar">
            <div class="topic-progress-fill" style="width: 0%" data-width="${percent}%"></div>
          </div>
        </div>
        <div class="topic-problems">
          <div class="topic-problem-count"><span class="dot easy"></span>${tp.easy || 0} Easy</div>
          <div class="topic-problem-count"><span class="dot medium"></span>${tp.medium || 0} Med</div>
          <div class="topic-problem-count"><span class="dot hard"></span>${tp.hard || 0} Hard</div>
        </div>
        <div class="topic-actions">
          <button class="topic-action-btn" data-action="add-easy" data-topic="${topic.id}">+ Easy</button>
          <button class="topic-action-btn" data-action="add-medium" data-topic="${topic.id}">+ Medium</button>
          <button class="topic-action-btn" data-action="add-hard" data-topic="${topic.id}">+ Hard</button>
        </div>
      `;

      grid.appendChild(card);
    });

    // Animate progress bars
    setTimeout(() => {
      grid.querySelectorAll('.topic-progress-fill[data-width]').forEach(el => {
        el.style.width = el.dataset.width;
      });
    }, 300);
  },

  /** Bind event handlers */
  bindEvents() {
    // Filter pills
    document.querySelectorAll('#dsa-filters .filter-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        document.querySelectorAll('#dsa-filters .filter-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        this.currentFilter = pill.dataset.filter;
        this.renderTopics();
      });
    });

    // Topic action buttons (delegated)
    document.getElementById('dsa-topics-grid')?.addEventListener('click', (e) => {
      const btn = e.target.closest('.topic-action-btn');
      if (!btn) return;

      const topicId = btn.dataset.topic;
      const action = btn.dataset.action;
      const difficulty = action.replace('add-', '');

      this.addProblem(topicId, difficulty);
    });
  },

  /** Add a solved problem */
  addProblem(topicId, difficulty) {
    const progress = this.getProgress();
    if (!progress[topicId]) {
      progress[topicId] = { solved: 0, easy: 0, medium: 0, hard: 0 };
    }

    const topic = this.topics.find(t => t.id === topicId);
    if (!topic) return;

    // Don't exceed total
    if (progress[topicId].solved >= topic.total) {
      Toast.warning('All problems completed for this topic!');
      return;
    }

    progress[topicId][difficulty] = (progress[topicId][difficulty] || 0) + 1;
    progress[topicId].solved = (progress[topicId].easy || 0) + (progress[topicId].medium || 0) + (progress[topicId].hard || 0);

    this.saveProgress(progress);
    StorageManager.recordActivity('coding', 1);
    this.render();

    const diffLabel = difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
    Toast.success(`+1 ${diffLabel} problem solved in ${topic.name}!`);
  },

  /** Reset a topic's progress */
  resetTopic(topicId) {
    const progress = this.getProgress();
    delete progress[topicId];
    this.saveProgress(progress);
    this.render();
    Toast.info('Topic progress reset.');
  }
};

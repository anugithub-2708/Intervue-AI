/* ========================================
   INTERVUE AI — Resume Score Dashboard
   Checklist-based scoring, ATS analysis,
   skill bars, and improvement suggestions.
   ======================================== */

const ResumeAnalyzer = {
  checklist: [
    { id: 'name', text: 'Full Name & Contact Info', weight: 8, category: 'basics' },
    { id: 'email', text: 'Professional Email Address', weight: 5, category: 'basics' },
    { id: 'linkedin', text: 'LinkedIn Profile Link', weight: 7, category: 'basics' },
    { id: 'github', text: 'GitHub / Portfolio Link', weight: 8, category: 'basics' },
    { id: 'summary', text: 'Professional Summary / Objective', weight: 6, category: 'content' },
    { id: 'education', text: 'Education Details with GPA', weight: 7, category: 'content' },
    { id: 'skills', text: 'Technical Skills Section', weight: 9, category: 'content' },
    { id: 'projects', text: 'At least 3 Projects with Descriptions', weight: 10, category: 'content' },
    { id: 'experience', text: 'Work / Internship Experience', weight: 9, category: 'content' },
    { id: 'achievements', text: 'Achievements & Awards', weight: 6, category: 'content' },
    { id: 'certifications', text: 'Certifications / Courses', weight: 5, category: 'content' },
    { id: 'formatting', text: 'Clean, Single-Page Format', weight: 7, category: 'format' },
    { id: 'fonts', text: 'Professional Font (10-12pt)', weight: 4, category: 'format' },
    { id: 'bullets', text: 'Action Verbs & Quantified Results', weight: 8, category: 'format' },
    { id: 'keywords', text: 'Industry-Relevant Keywords', weight: 7, category: 'ats' },
    { id: 'noerrors', text: 'No Spelling / Grammar Errors', weight: 4, category: 'ats' }
  ],

  skills: [
    { name: 'Data Structures & Algorithms', key: 'dsa' },
    { name: 'Programming Languages', key: 'languages' },
    { name: 'Web Development', key: 'web' },
    { name: 'Database Management', key: 'database' },
    { name: 'System Design', key: 'system' },
    { name: 'Version Control (Git)', key: 'git' },
    { name: 'Communication Skills', key: 'communication' },
    { name: 'Problem Solving', key: 'problem' }
  ],

  missingSkills: [
    'Docker', 'Kubernetes', 'CI/CD', 'AWS/Cloud', 'REST APIs',
    'GraphQL', 'TypeScript', 'Testing (Jest/JUnit)', 'Agile/Scrum',
    'System Design', 'Redis', 'Message Queues'
  ],

  /** Initialize */
  init() {
    this.render();
    this.bindEvents();
  },

  /** Get checked items from storage */
  getCheckedItems() {
    return StorageManager.get('resumeChecklist', []);
  },

  /** Get skill levels from storage */
  getSkillLevels() {
    return StorageManager.get('resumeSkills', {});
  },

  /** Calculate resume score */
  calculateScore() {
    const checked = this.getCheckedItems();
    const totalWeight = this.checklist.reduce((sum, item) => sum + item.weight, 0);
    const earnedWeight = this.checklist
      .filter(item => checked.includes(item.id))
      .reduce((sum, item) => sum + item.weight, 0);
    return Math.round((earnedWeight / totalWeight) * 100);
  },

  /** Calculate ATS score */
  calculateATSScore() {
    const checked = this.getCheckedItems();
    const atsItems = this.checklist.filter(i => ['ats', 'content', 'format'].includes(i.category));
    const atsChecked = atsItems.filter(i => checked.includes(i.id));
    return Math.round((atsChecked.length / atsItems.length) * 100);
  },

  /** Render all resume sections */
  render() {
    this.renderScoreMeter();
    this.renderATSScore();
    this.renderChecklist();
    this.renderSkillBars();
    this.renderMissingSkills();
  },

  /** Render circular score meter */
  renderScoreMeter() {
    const container = document.getElementById('resume-meter');
    if (!container) return;

    const score = this.calculateScore();
    StorageManager.set('resumeScore', score);
    const circumference = 2 * Math.PI * 45;
    const offset = circumference - (score / 100) * circumference;

    let label, labelClass;
    if (score >= 85) { label = 'Excellent'; labelClass = 'excellent'; }
    else if (score >= 65) { label = 'Good'; labelClass = 'good'; }
    else if (score >= 40) { label = 'Average'; labelClass = 'average'; }
    else { label = 'Needs Work'; labelClass = 'poor'; }

    // Determine color based on score
    let strokeColor;
    if (score >= 85) strokeColor = '#00e676';
    else if (score >= 65) strokeColor = '#00d4ff';
    else if (score >= 40) strokeColor = '#ffab40';
    else strokeColor = '#ff5252';

    container.innerHTML = `
      <svg viewBox="0 0 100 100">
        <defs>
          <linearGradient id="resumeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style="stop-color:${strokeColor}" />
            <stop offset="100%" style="stop-color:${strokeColor}88" />
          </linearGradient>
        </defs>
        <circle class="meter-bg" cx="50" cy="50" r="45"/>
        <circle class="meter-fill" cx="50" cy="50" r="45"
          stroke="url(#resumeGradient)"
          stroke-dasharray="${circumference}"
          stroke-dashoffset="${circumference}"
          data-offset="${offset}"/>
      </svg>
      <div class="resume-meter-value">
        <div class="score" data-target="${score}">0</div>
        <div class="max-score">/ 100</div>
      </div>
    `;

    const labelEl = document.getElementById('resume-score-label');
    if (labelEl) {
      labelEl.textContent = label;
      labelEl.className = `resume-score-label ${labelClass}`;
    }

    // Animate
    setTimeout(() => {
      const fill = container.querySelector('.meter-fill');
      if (fill) fill.style.strokeDashoffset = offset;

      const numEl = container.querySelector('.score');
      if (numEl) {
        const target = parseInt(numEl.dataset.target);
        const start = performance.now();
        const tick = (now) => {
          const progress = Math.min((now - start) / 1200, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          numEl.textContent = Math.round(target * eased);
          if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }
    }, 400);
  },

  /** Render ATS score */
  renderATSScore() {
    const atsScore = this.calculateATSScore();
    const barFill = document.querySelector('.ats-score-bar-fill');
    const valueEl = document.querySelector('.ats-score-value');

    if (barFill) {
      let color;
      if (atsScore >= 80) color = 'var(--success)';
      else if (atsScore >= 50) color = 'var(--warning)';
      else color = 'var(--danger)';

      barFill.style.background = color;
      setTimeout(() => barFill.style.width = atsScore + '%', 300);
    }

    if (valueEl) valueEl.textContent = `${atsScore}% ATS Compatible`;

    // Render ATS metrics
    const metricsContainer = document.getElementById('ats-metrics');
    if (metricsContainer) {
      const checked = this.getCheckedItems();
      const metrics = [
        { label: 'Keyword Optimization', pass: checked.includes('keywords') },
        { label: 'Proper Formatting', pass: checked.includes('formatting') },
        { label: 'No Grammar Errors', pass: checked.includes('noerrors') },
        { label: 'Action Verbs Used', pass: checked.includes('bullets') },
        { label: 'Skills Section Present', pass: checked.includes('skills') },
        { label: 'Professional Font', pass: checked.includes('fonts') }
      ];

      metricsContainer.innerHTML = metrics.map(m => `
        <div class="ats-metric">
          <div class="ats-metric-icon ${m.pass ? 'pass' : 'fail'}">
            ${m.pass ? '✓' : '✕'}
          </div>
          <span class="ats-metric-label">${m.label}</span>
          <span class="ats-metric-status ${m.pass ? 'pass' : 'fail'}">${m.pass ? 'Pass' : 'Missing'}</span>
        </div>
      `).join('');
    }
  },

  /** Render checklist */
  renderChecklist() {
    const container = document.getElementById('checklist-items');
    if (!container) return;

    const checked = this.getCheckedItems();
    const progressEl = document.getElementById('checklist-progress');
    if (progressEl) {
      progressEl.textContent = `${checked.length}/${this.checklist.length}`;
    }

    container.innerHTML = this.checklist.map(item => `
      <div class="checklist-item ${checked.includes(item.id) ? 'checked' : ''}" data-id="${item.id}">
        <div class="checklist-checkbox">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><polyline points="20 6 9 17 4 12"/></svg>
        </div>
        <span class="checklist-item-text">${item.text}</span>
        <span class="checklist-item-weight">+${item.weight}</span>
      </div>
    `).join('');
  },

  /** Render skill bars */
  renderSkillBars() {
    const container = document.getElementById('skill-bars');
    if (!container) return;

    const levels = this.getSkillLevels();
    const colors = ['#00d4ff', '#4d7cfe', '#7c5cfc', '#00e676', '#ffab40', '#ff6b9d', '#ff5252', '#00bcd4'];

    container.innerHTML = this.skills.map((skill, i) => {
      const value = levels[skill.key] || Math.floor(Math.random() * 40 + 30);
      return `
        <div class="skill-bar-item">
          <div class="skill-bar-header">
            <span class="skill-bar-name">${skill.name}</span>
            <span class="skill-bar-value">${value}%</span>
          </div>
          <div class="skill-bar-track">
            <div class="skill-bar-fill" style="width: 0%; background: ${colors[i % colors.length]}" data-width="${value}%"></div>
          </div>
        </div>
      `;
    }).join('');

    // Animate
    setTimeout(() => {
      container.querySelectorAll('.skill-bar-fill[data-width]').forEach(el => {
        el.style.width = el.dataset.width;
      });
    }, 500);
  },

  /** Render missing skills */
  renderMissingSkills() {
    const container = document.getElementById('missing-skills-list');
    if (!container) return;

    const addedSkills = StorageManager.get('addedSkills', []);

    container.innerHTML = this.missingSkills.map(skill => `
      <span class="missing-skill-tag ${addedSkills.includes(skill) ? 'added' : ''}" data-skill="${skill}">
        ${addedSkills.includes(skill) ? '✓ ' : '+ '}${skill}
      </span>
    `).join('');
  },

  /** Bind events */
  bindEvents() {
    // Checklist toggle
    document.getElementById('checklist-items')?.addEventListener('click', (e) => {
      const item = e.target.closest('.checklist-item');
      if (!item) return;

      const id = item.dataset.id;
      let checked = this.getCheckedItems();

      if (checked.includes(id)) {
        checked = checked.filter(i => i !== id);
      } else {
        checked.push(id);
      }

      StorageManager.set('resumeChecklist', checked);
      this.render();
    });

    // Missing skill toggle
    document.getElementById('missing-skills-list')?.addEventListener('click', (e) => {
      const tag = e.target.closest('.missing-skill-tag');
      if (!tag) return;

      const skill = tag.dataset.skill;
      let added = StorageManager.get('addedSkills', []);

      if (added.includes(skill)) {
        added = added.filter(s => s !== skill);
      } else {
        added.push(skill);
        Toast.success(`"${skill}" marked as learned!`, 2000);
      }

      StorageManager.set('addedSkills', added);
      this.renderMissingSkills();
    });
  }
};

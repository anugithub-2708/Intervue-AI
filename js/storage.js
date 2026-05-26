/* ========================================
   INTERVUE AI — Storage Manager
   Handles all localStorage operations with
   namespacing, JSON serialization, and 
   graceful error handling.
   ======================================== */

const StorageManager = {
  PREFIX: 'intervue_',

  /**
   * Get a value from localStorage
   * @param {string} key - Storage key (auto-prefixed)
   * @param {*} defaultValue - Fallback if key doesn't exist
   * @returns {*} Parsed value or defaultValue
   */
  get(key, defaultValue = null) {
    try {
      const raw = localStorage.getItem(this.PREFIX + key);
      if (raw === null) return defaultValue;
      return JSON.parse(raw);
    } catch (e) {
      console.warn(`[StorageManager] Failed to read key "${key}":`, e);
      return defaultValue;
    }
  },

  /**
   * Set a value in localStorage
   * @param {string} key - Storage key (auto-prefixed)
   * @param {*} value - Value to store (will be JSON-serialized)
   * @returns {boolean} Success status
   */
  set(key, value) {
    try {
      localStorage.setItem(this.PREFIX + key, JSON.stringify(value));
      return true;
    } catch (e) {
      console.error(`[StorageManager] Failed to write key "${key}":`, e);
      // Handle quota exceeded
      if (e.name === 'QuotaExceededError' || e.code === 22) {
        console.warn('[StorageManager] Storage quota exceeded. Attempting cleanup...');
        this._cleanup();
        try {
          localStorage.setItem(this.PREFIX + key, JSON.stringify(value));
          return true;
        } catch (retryError) {
          console.error('[StorageManager] Cleanup failed to free space.');
        }
      }
      return false;
    }
  },

  /**
   * Remove a key from localStorage
   * @param {string} key - Storage key (auto-prefixed)
   */
  remove(key) {
    try {
      localStorage.removeItem(this.PREFIX + key);
    } catch (e) {
      console.warn(`[StorageManager] Failed to remove key "${key}":`, e);
    }
  },

  /**
   * Check if a key exists in localStorage
   * @param {string} key - Storage key (auto-prefixed)
   * @returns {boolean}
   */
  has(key) {
    return localStorage.getItem(this.PREFIX + key) !== null;
  },

  /**
   * Get all keys that belong to INTERVUE AI
   * @returns {string[]} Array of keys (without prefix)
   */
  keys() {
    const result = [];
    for (let i = 0; i < localStorage.length; i++) {
      const fullKey = localStorage.key(i);
      if (fullKey && fullKey.startsWith(this.PREFIX)) {
        result.push(fullKey.substring(this.PREFIX.length));
      }
    }
    return result;
  },

  /**
   * Update a value using a callback function
   * Useful for incrementing counters, appending to arrays, etc.
   * @param {string} key - Storage key
   * @param {Function} updater - Function that receives current value, returns new value
   * @param {*} defaultValue - Default if key doesn't exist yet
   */
  update(key, updater, defaultValue = null) {
    const current = this.get(key, defaultValue);
    const updated = updater(current);
    return this.set(key, updated);
  },

  /**
   * Get today's date string in YYYY-MM-DD format
   * Used for daily tracking (streaks, analytics, etc.)
   * @returns {string}
   */
  today() {
    return new Date().toISOString().split('T')[0];
  },

  /**
   * Record activity for today (used by streak counter & heatmap)
   * @param {string} type - Activity type (e.g., 'coding', 'study', 'interview')
   * @param {number} value - Activity value to add
   */
  recordActivity(type, value = 1) {
    const date = this.today();
    const activities = this.get('activities', {});
    if (!activities[date]) activities[date] = {};
    if (!activities[date][type]) activities[date][type] = 0;
    activities[date][type] += value;
    this.set('activities', activities);
    this._updateStreak();
  },

  /**
   * Get activity data for a date range
   * @param {number} days - Number of days to look back
   * @returns {Object} Date-keyed activity data
   */
  getActivities(days = 30) {
    const activities = this.get('activities', {});
    const result = {};
    const now = new Date();
    for (let i = 0; i < days; i++) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const key = date.toISOString().split('T')[0];
      result[key] = activities[key] || {};
    }
    return result;
  },

  /**
   * Calculate and update the current streak
   * @private
   */
  _updateStreak() {
    const activities = this.get('activities', {});
    let streak = 0;
    const now = new Date();
    
    for (let i = 0; i < 365; i++) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const key = date.toISOString().split('T')[0];
      if (activities[key] && Object.keys(activities[key]).length > 0) {
        streak++;
      } else if (i > 0) {
        // Allow today to not have activity yet
        break;
      }
    }
    this.set('streak', streak);
  },

  /**
   * Get current streak count
   * @returns {number}
   */
  getStreak() {
    return this.get('streak', 0);
  },

  /**
   * Emergency cleanup — remove oldest activity data
   * @private
   */
  _cleanup() {
    const activities = this.get('activities', {});
    const dates = Object.keys(activities).sort();
    // Remove oldest 30 days of data
    const toRemove = dates.slice(0, 30);
    toRemove.forEach(date => delete activities[date]);
    this.set('activities', activities);
  },

  /**
   * Export all INTERVUE data as a JSON object
   * @returns {Object}
   */
  exportAll() {
    const data = {};
    this.keys().forEach(key => {
      data[key] = this.get(key);
    });
    return data;
  },

  /**
   * Clear all INTERVUE data
   */
  clearAll() {
    this.keys().forEach(key => this.remove(key));
  }
};

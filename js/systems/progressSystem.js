const STORAGE_KEY = 'soundless_steps_progress_v1';

/**
 * Persists unlocked levels and best stealth scores in localStorage.
 */
export class ProgressSystem {
  constructor(totalLevels = 5) {
    this.totalLevels = totalLevels;
    this.unlockedIndex = 0;
    this.bestScores = {};
    this.load();
  }

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (typeof data.unlockedIndex === 'number') {
        this.unlockedIndex = Math.max(0, Math.min(this.totalLevels - 1, data.unlockedIndex));
      }
      if (data.bestScores && typeof data.bestScores === 'object') {
        this.bestScores = data.bestScores;
      }
    } catch {
      // Ignore storage errors in restricted environments
    }
  }

  save() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          unlockedIndex: this.unlockedIndex,
          bestScores: this.bestScores,
        })
      );
    } catch {
      // Ignore storage errors
    }
  }

  isUnlocked(index) {
    return index <= this.unlockedIndex;
  }

  completeLevel(index, score) {
    const prevBest = this.bestScores[index] ?? 0;
    if (score > prevBest) {
      this.bestScores[index] = score;
    }
    if (index + 1 < this.totalLevels && index + 1 > this.unlockedIndex) {
      this.unlockedIndex = index + 1;
    }
    this.save();
  }

  getBestScore(index) {
    return this.bestScores[index] ?? 0;
  }
}

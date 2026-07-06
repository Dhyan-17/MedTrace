/**
 * Computes progress information from a list of milestones.
 * Only 'completed' milestones are counted in the numerator.
 * 
 * @param {Array} milestones - List of milestones.
 * @returns {Object} Progress details { completed, total, pct }.
 */
export function getMilestoneProgress(milestones) {
  if (!milestones || milestones.length === 0) {
    return { completed: 0, total: 0, pct: 0 };
  }
  const completed = milestones.filter(m => m.status === 'completed').length;
  return {
    completed,
    total: milestones.length,
    pct: Math.round((completed / milestones.length) * 100),
  };
}

/**
 * Derives whether an achievement has been earned based on its progress and target values.
 * 
 * @param {Object} achievement - Achievement object containing progress and target fields.
 * @returns {Boolean} True if achievement is earned, false otherwise.
 */
export function isAchievementEarned(achievement) {
  if (!achievement) return false;
  return achievement.progress >= achievement.target;
}

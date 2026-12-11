/**
 * Compute lab result status relative to reference bounds.
 * Values equal to referenceMin or referenceMax are considered normal.
 * @param {number} value
 * @param {number} min
 * @param {number} max
 * @returns {'low' | 'normal' | 'high'}
 */
module.exports = (value, min, max) => {
  if (value < min) return 'low';
  if (value > max) return 'high';
  return 'normal';
};

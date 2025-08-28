import { getColorCategory } from './colors.js'

const KEY = 'rgb-trainer-stats-v1';

export const loadStats = () => {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

export const saveStats = (stats) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(stats));
  } catch {}
};

export const updateStatsWithAttempt = (stats, correct, guess) => {
  const next = stats || {
    attempts: 0,
    avgDistance: 0,
    channelBias: { r: 0, g: 0, b: 0 },
    categoryErrors: {},
  };

  const dr = guess.r - correct.r;
  const dg = guess.g - correct.g;
  const db = guess.b - correct.b;
  const abs = Math.sqrt(dr * dr + dg * dg + db * db);

  const attempts = next.attempts + 1;
  const avgDistance = (next.avgDistance * next.attempts + abs) / attempts;
  // Exponential moving average for bias
  const alpha = 0.2;
  const channelBias = {
    r: (1 - alpha) * next.channelBias.r + alpha * dr,
    g: (1 - alpha) * next.channelBias.g + alpha * dg,
    b: (1 - alpha) * next.channelBias.b + alpha * db,
  };

  // Track category errors
  const cat = getColorCategory(correct)
  const ce = next.categoryErrors[cat] || { count: 0, absErrorSum: 0 }
  const categoryErrors = {
    ...next.categoryErrors,
    [cat]: { count: ce.count + 1, absErrorSum: ce.absErrorSum + Math.abs(abs) },
  }

  return { ...next, attempts, avgDistance, channelBias, categoryErrors };
};


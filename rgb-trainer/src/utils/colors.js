// Color utilities and adaptive sampling logic

const clampChannel = (value) => Math.max(0, Math.min(255, Math.round(value)));

export const clampRgb = (rgb) => ({
  r: clampChannel(rgb.r),
  g: clampChannel(rgb.g),
  b: clampChannel(rgb.b),
});

export const rgbToCss = ({ r, g, b }) => `rgb(${clampChannel(r)} ${clampChannel(g)} ${clampChannel(b)})`;
export const rgbToString = ({ r, g, b }) => `${clampChannel(r)}, ${clampChannel(g)}, ${clampChannel(b)}`;

export const colorDistance = (a, b) => {
  const dr = a.r - b.r;
  const dg = a.g - b.g;
  const db = a.b - b.b;
  return Math.sqrt(dr * dr + dg * dg + db * db);
};

export const parseRgbInputs = (rStr, gStr, bStr) => {
  const r = clampChannel(parseInt(rStr, 10));
  const g = clampChannel(parseInt(gStr, 10));
  const b = clampChannel(parseInt(bStr, 10));
  return { r: isNaN(r) ? 0 : r, g: isNaN(g) ? 0 : g, b: isNaN(b) ? 0 : b };
};

// Simple categorization to distinguish reds vs pinks etc.
export const getColorCategory = ({ r, g, b }) => {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const isGray = max - min < 12; // very low chroma
  if (isGray) return 'neutral';

  const rd = r - (g + b) / 2;
  const gd = g - (r + b) / 2;
  const bd = b - (r + g) / 2;

  if (rd > 30) {
    // pink if blue contributes and green is lower
    if (b > 80 && g < r && r > 160) return 'pink';
    return 'red';
  }
  if (gd > 30) {
    if (r > 120 && b < 100) return 'yellow';
    if (b > 120 && r < 100) return 'cyan';
    return 'green';
  }
  if (bd > 30) {
    if (r > 120 && g < 100) return 'magenta';
    return 'blue';
  }

  // secondary blends
  if (r > 160 && g > 160 && b < 80) return 'yellow';
  if (g > 160 && b > 160 && r < 80) return 'cyan';
  if (r > 160 && b > 160 && g < 80) return 'magenta';
  return 'other';
};

const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

const pickFrom = (arr) => arr[Math.floor(Math.random() * arr.length)];

const EASY_STEPS = [0, 128, 255];
const PRIMARYS = [
  { r: 255, g: 0, b: 0 },
  { r: 0, g: 255, b: 0 },
  { r: 0, g: 0, b: 255 },
];
const SECONDARIES = [
  { r: 255, g: 255, b: 0 },
  { r: 0, g: 255, b: 255 },
  { r: 255, g: 0, b: 255 },
];

export const randomEasyColor = () => pickFrom([...PRIMARYS, ...SECONDARIES]);

export const randomSteppedColor = () => ({
  r: pickFrom(EASY_STEPS),
  g: pickFrom(EASY_STEPS),
  b: pickFrom(EASY_STEPS),
});

export const randomFullColor = () => ({
  r: randomInt(0, 255),
  g: randomInt(0, 255),
  b: randomInt(0, 255),
});

export const generateDistractors = (correct, stats, count = 3) => {
  const distractors = [];
  const bias = stats?.channelBias || { r: 0, g: 0, b: 0 };
  for (let i = 0; i < 12 && distractors.length < count; i++) {
    // create near-miss around correct, nudged by typical bias
    const jitter = () => randomInt(-40, 40);
    const candidate = clampRgb({
      r: correct.r + jitter() + Math.round(bias.r),
      g: correct.g + jitter() + Math.round(bias.g),
      b: correct.b + jitter() + Math.round(bias.b),
    });
    const tooClose = colorDistance(candidate, correct) < 20;
    const identical = candidate.r === correct.r && candidate.g === correct.g && candidate.b === correct.b;
    if (!tooClose && !identical) distractors.push(candidate);
  }
  while (distractors.length < count) distractors.push(randomFullColor());
  return distractors;
};

export const multipleChoiceOptions = (correct, stats, total = 4) => {
  const distractors = generateDistractors(correct, stats, total - 1);
  const options = [...distractors, correct];
  // shuffle
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }
  return options;
};

// Adaptive sampling: weight categories with higher error
export const sampleAdaptiveColor = (stats, stage = 0) => {
  const basePick = stage <= 0 ? randomEasyColor : stage === 1 ? randomSteppedColor : randomFullColor;
  if (!stats || !stats.categoryErrors) return basePick();

  const entries = Object.entries(stats.categoryErrors);
  if (!entries.length) return basePick();

  const weights = entries.map(([cat, data]) => {
    const avgAbs = data.count ? data.absErrorSum / data.count : 0;
    // softplus weighting with base 1
    return { cat, w: 1 + avgAbs / 40 };
  });
  const totalW = weights.reduce((s, x) => s + x.w, 0);
  let pick = Math.random() * totalW;
  const chosen = weights.find(({ w }) => (pick -= w) <= 0) || weights[weights.length - 1];

  // sample until the category roughly matches chosen
  for (let i = 0; i < 20; i++) {
    const candidate = basePick();
    if (getColorCategory(candidate) === chosen.cat) return candidate;
  }
  return basePick();
};

export const nextColor = (mode) => {
  if (mode === 'easy') return randomEasyColor();
  if (mode === 'steps') return randomSteppedColor();
  return randomFullColor();
};


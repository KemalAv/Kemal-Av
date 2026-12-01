/**
 * Shared SNBT 2030 scoring rules: theta <-> subtest score, z-score (= theta), and rank.
 * Same numbers as Snbt2030Simulator.tsx; the osu! PP profile uses these so both pages agree.
 */

export const SUBTEST_KEYS = ['pu', 'pbm', 'ppu', 'pk', 'litIndo', 'litIng', 'pm'] as const;
export type SubtestKey = typeof SUBTEST_KEYS[number];

// Fixed maximum score per subtest
export const SUBTEST_CEILING: Record<SubtestKey, number> = {
  pu: 900,
  ppu: 950,
  pbm: 950,
  litIndo: 850,
  pk: 1000,
  litIng: 900,
  pm: 950,
};

// Slider / score floor and theta bounds
export const SCORE_FLOOR = 250;
export const THETA_MIN = -3;
export const THETA_MAX = 3;

const REF_MAX = 860; // score the curve gives at theta = +3
const TABLE: [number, number][] = [
  [-2.0833, 250], [-1.25, 358], [-0.4167, 470], [0.1667, 548],
  [0.65, 612], [1.0, 646], [1.3667, 673], [1.6667, 700],
];

const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));

const curve = (theta: number) => {
  if (theta <= TABLE[0][0]) return TABLE[0][1] + 120 * (theta - TABLE[0][0]);
  if (theta >= TABLE[TABLE.length - 1][0]) return TABLE[TABLE.length - 1][1] + 120 * (theta - TABLE[TABLE.length - 1][0]);
  let i = 1;
  while (theta > TABLE[i][0]) i++;
  const [x0, y0] = TABLE[i - 1];
  const [x1, y1] = TABLE[i];
  return y0 + ((y1 - y0) * (theta - x0)) / (x1 - x0);
};

const curveInverse = (raw: number) => {
  if (raw <= TABLE[0][1]) return TABLE[0][0] + (raw - TABLE[0][1]) / 120;
  if (raw >= TABLE[TABLE.length - 1][1]) return TABLE[TABLE.length - 1][0] + (raw - TABLE[TABLE.length - 1][1]) / 120;
  let i = 1;
  while (raw > TABLE[i][1]) i++;
  const [x0, y0] = TABLE[i - 1];
  const [x1, y1] = TABLE[i];
  return x0 + ((x1 - x0) * (raw - y0)) / (y1 - y0);
};

/** Subtest score (250 .. ceiling) for a theta. */
export const subtestScoreFromTheta = (theta: number, key: SubtestKey): number => {
  const t = clamp(theta, THETA_MIN, THETA_MAX);
  const ceiling = SUBTEST_CEILING[key];
  const raw = 500 + (curve(t) - 500) * ((ceiling - 500) / (REF_MAX - 500));
  return Math.max(SCORE_FLOOR, Math.min(1000, Math.round(raw)));
};

/** Theta that gives a subtest score (inverse of subtestScoreFromTheta). */
export const thetaFromSubtestScore = (score: number, key: SubtestKey): number => {
  const ceiling = SUBTEST_CEILING[key];
  if (score >= ceiling) return THETA_MAX;
  if (score <= SCORE_FLOOR) return THETA_MIN;
  const raw = 500 + (score - 500) * ((REF_MAX - 500) / (ceiling - 500));
  return clamp(curveInverse(raw), THETA_MIN, THETA_MAX);
};

/** Standard normal CDF (Abramowitz-Stegun). */
export const normalCdf = (z: number): number => {
  const sign = z >= 0 ? 1 : -1;
  const x = Math.abs(z) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * x);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x));
  return 0.5 * (1 + sign * y);
};

/**
 * z-score is theta. Top % comes from a custom curve through fixed anchor points (not a normal curve):
 *   theta +3 = 0% (rank #1), +2 = 0.2%, +1 = 4%, 0 = 50%; negative theta mirrors the positive side.
 * Between 0 and +2 the curve is log-linear; between +2 and +3 it falls linearly to 0.
 */
const TOP_ANCHORS: [number, number][] = [[0, 50], [1, 4], [2, 0.2]];

const topPctPositive = (theta: number): number => {
  const t = clamp(theta, 0, THETA_MAX);
  if (t >= 2) return 0.2 * (THETA_MAX - t) / (THETA_MAX - 2);
  let i = 1;
  while (t > TOP_ANCHORS[i][0]) i++;
  const [x0, y0] = TOP_ANCHORS[i - 1];
  const [x1, y1] = TOP_ANCHORS[i];
  const f = (t - x0) / (x1 - x0);
  return Math.exp(Math.log(y0) + f * (Math.log(y1) - Math.log(y0)));
};

export const topPctFromTheta = (theta: number): number => {
  const t = clamp(theta, THETA_MIN, THETA_MAX);
  return t >= 0 ? topPctPositive(t) : 100 - topPctPositive(-t);
};

/** Rank number out of a population (default 850,000). Max score = #1. */
export const rankFromTheta = (theta: number, population = 850000): number =>
  Math.max(1, Math.min(population, 1 + Math.round((topPctFromTheta(theta) / 100) * (population - 1))));

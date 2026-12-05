export const BALL_SIZE_KEY = 'fcsim-match-ball-size';
export const MIN_BALL_SIZE = 0.6;
export const MAX_BALL_SIZE = 2.5;
export function normalizeBallSize(value) {
  const size = Number(value);
  return Number.isFinite(size) && size > 0 ? Math.min(MAX_BALL_SIZE, Math.max(MIN_BALL_SIZE, size)) : 1;
}
export function readBallSize(storage) {
  try { storage ??= globalThis.localStorage; return normalizeBallSize(storage?.getItem(BALL_SIZE_KEY)); }
  catch { return 1; }
}
export function saveBallSize(storage, value) {
  try { storage ??=globalThis.localStorage; storage?.setItem(BALL_SIZE_KEY, String(normalizeBallSize(value))); }
  catch { /* Storage can be unavailable in private mode. */ }
}

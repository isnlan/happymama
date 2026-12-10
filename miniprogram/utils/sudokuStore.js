const ROUND_KEY = 'happymama-sudoku-round-v1';
const CANDIDATES_KEY = 'happymama-sudoku-candidates-v1';

export function loadRound() {
  const round = wx.getStorageSync(ROUND_KEY);
  return round || null;
}

export function saveRound(round) {
  wx.setStorageSync(ROUND_KEY, round);
}

export function loadCandidateHighlight() {
  return wx.getStorageSync(CANDIDATES_KEY) !== false;
}

export function saveCandidateHighlight(enabled) {
  wx.setStorageSync(CANDIDATES_KEY, enabled);
}

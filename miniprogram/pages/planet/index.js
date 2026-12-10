import { getState } from '../../utils/pregnancyStore';
import { DIFFICULTIES, formatTime } from '../../utils/sudoku';
import { loadRound } from '../../utils/sudokuStore';

Page({
  data: {
    ready: false,
    difficulties: DIFFICULTIES,
    difficulty: 'easy',
    resume: null,
  },

  onShow() {
    const ready = Boolean(getState().profile);
    this.openingGame = false;
    if (!ready) {
      this.setData({ ready });
      wx.switchTab({ url: '/pages/home/index' });
      return;
    }
    const round = loadRound();
    let resume = null;
    if (round && !round.completed) {
      const level = DIFFICULTIES.find((item) => item.id === round.difficulty);
      const total = round.givens.filter((digit) => !digit).length;
      const filled = round.grid.filter((digit, index) => !round.givens[index] && digit === round.solution[index]).length;
      resume = { label: level.label, time: formatTime(round.elapsedMs), total, filled, percent: (filled * 100) / total };
    }
    this.setData({ ready, resume });
  },

  selectDifficulty(event) {
    this.setData({ difficulty: event.currentTarget.dataset.difficulty });
  },

  openSudoku(query = '') {
    if (this.openingGame) return;
    this.openingGame = true;
    wx.navigateTo({
      url: '/pages/sudoku/index' + query,
      fail: () => {
        this.openingGame = false;
        wx.showToast({ title: '暂时无法打开数独', icon: 'none' });
      },
    });
  },

  resumeSudoku() {
    this.openSudoku();
  },

  startSudoku() {
    if (this.openingGame) return;
    const query = '?difficulty=' + this.data.difficulty;
    if (!this.data.resume) {
      this.openSudoku(query);
      return;
    }
    wx.showModal({
      title: '开始新游戏',
      content: '开始新游戏会替换当前进度。',
      confirmText: '开始',
      success: ({ confirm }) => {
        if (confirm) this.openSudoku(query);
      },
    });
  },
});

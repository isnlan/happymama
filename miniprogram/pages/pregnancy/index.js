import { getWeeklyGuide } from '../../data/guides';
import { getPregnancyProgress } from '../../utils/pregnancy';
import { getState } from '../../utils/pregnancyStore';

Page({
  data: {
    ready: false,
    progress: null,
    selectedWeek: 4,
    guide: null,
    isCurrentWeek: true,
    previousWeek: 3,
    nextWeek: 5,
  },

  onShow() {
    const state = getState();
    if (!state.profile) {
      wx.switchTab({ url: '/pages/home/index' });
      return;
    }
    const progress = getPregnancyProgress(state.profile);
    const selectedWeek = progress.contentWeek;
    this.setData({
      ready: true,
      progress,
      selectedWeek,
      guide: getWeeklyGuide(selectedWeek),
      isCurrentWeek: progress.weeks === selectedWeek,
      previousWeek: selectedWeek - 1,
      nextWeek: selectedWeek + 1,
    });
  },

  changeWeek(e) {
    const selectedWeek = Number(e.currentTarget.dataset.week);
    if (selectedWeek < 4 || selectedWeek > 40) return;
    this.setData({
      selectedWeek,
      guide: getWeeklyGuide(selectedWeek),
      isCurrentWeek: this.data.progress.weeks === selectedWeek,
      previousWeek: selectedWeek - 1,
      nextWeek: selectedWeek + 1,
    });
  },
});

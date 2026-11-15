import { getPregnancyProgress } from '../../utils/pregnancy';
import { getState, saveReminders, setViewerRole } from '../../utils/pregnancyStore';

Page({
  data: { ready: false, profile: null, progress: null, reminders: null, isMother: true, hasFamily: false },

  onShow() {
    const state = getState();
    if (!state.profile) {
      wx.switchTab({ url: '/pages/home/index' });
      return;
    }
    this.setData({
      ready: true,
      profile: state.profile,
      progress: getPregnancyProgress(state.profile),
      reminders: state.reminders,
      isMother: state.viewerRole === 'mother',
      hasFamily: Boolean(state.family),
    });
  },

  editProfile() {
    wx.navigateTo({ url: '/pages/onboarding/index?edit=1' });
  },

  onDailyReminder(e) {
    const reminders = saveReminders({ dailyEnabled: e.detail.value });
    this.setData({ reminders: reminders.reminders });
  },

  onWeeklyReminder(e) {
    const reminders = saveReminders({ weeklyEnabled: e.detail.value });
    this.setData({ reminders: reminders.reminders });
  },

  onTimeChange(e) {
    const reminders = saveReminders({ dailyTime: e.detail.value });
    this.setData({ reminders: reminders.reminders });
  },

  switchToMother() {
    setViewerRole('mother');
    this.onShow();
  },

  goToFamily() {
    wx.switchTab({ url: '/pages/family/index' });
  },
});

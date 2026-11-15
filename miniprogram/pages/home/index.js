import { getDailyGuide, getWeeklyGuide } from '../../data/guides';
import { getPregnancyProgress, getToday } from '../../utils/pregnancy';
import { getState, toggleDailyTask, toggleFamilyTask } from '../../utils/pregnancyStore';

Page({
  data: {
    ready: false,
    profile: null,
    progress: null,
    guide: null,
    daily: null,
    tasks: [],
    familyTask: null,
    isMother: true,
    greeting: '',
    emptyMessage: '',
  },

  onShow() {
    this.loadPage();
  },

  loadPage() {
    const state = getState();
    if (!state.profile) {
      wx.redirectTo({ url: '/pages/onboarding/index' });
      return;
    }
    const progress = getPregnancyProgress(state.profile);
    if (!progress || !progress.hasWeeklyContent) {
      const emptyMessage =
        !progress || progress.status === 'future'
          ? '填写的日期晚于今天。'
          : progress.status === 'past-range'
          ? '当前日期已超过 42 周。'
          : '内置每周指南从孕 4 周开始提供。';
      this.setData({
        ready: true,
        profile: state.profile,
        progress,
        guide: null,
        daily: null,
        tasks: [],
        emptyMessage,
      });
      return;
    }
    const today = getToday();
    const daily = getDailyGuide(progress.contentWeek, today);
    const completedTasks = state.dailyTasks[today] || {};
    const familyCompleted = state.familyTasks[today] || {};
    this.setData({
      ready: true,
      profile: state.profile,
      progress,
      progressPercent: Math.min(100, Math.max(0, (progress.weeks / 40) * 100)),
      guide: getWeeklyGuide(progress.contentWeek),
      daily: {
        ...daily,
        attention: daily.attention.map((item) => ({
          ...item,
          className: item.level === '需要尽快咨询医生' ? 'urgent' : '',
        })),
      },
      tasks: daily.tasks.map((task) => {
        const completed = Boolean(completedTasks[task.id]);
        return {
          ...task,
          completed,
          statusText: completed ? '已完成' : '待完成',
          className: completed ? 'completed' : '',
        };
      }),
      familyTask: (() => {
        const completed = Boolean(familyCompleted[daily.familyTask.id]);
        return {
          ...daily.familyTask,
          completed,
          title: completed ? '已完成支持事项' : daily.familyTask.title,
          className: completed ? 'completed' : '',
        };
      })(),
      isMother: state.viewerRole === 'mother',
      greeting: state.viewerRole === 'mother' ? '今天也请好好照顾自己' : '今天，一起照顾好她',
    });
  },

  toggleTask(e) {
    if (!this.data.isMother) return;
    toggleDailyTask(e.currentTarget.dataset.id);
    this.loadPage();
  },

  toggleFamilyTask() {
    toggleFamilyTask('family-support');
    this.loadPage();
  },

  goToProfile() {
    wx.switchTab({ url: '/pages/my/index' });
  },
});

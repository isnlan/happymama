import { getDailyGuide } from '../../data/guides';
import { getPregnancyProgress, getToday } from '../../utils/pregnancy';
import {
  addFamilyMember,
  createFamily,
  getState,
  removeFamilyMember,
  setViewerRole,
  toggleFamilyTask,
} from '../../utils/pregnancyStore';

Page({
  data: {
    ready: false,
    isMother: true,
    family: null,
    progress: null,
    familyTask: null,
    memberName: '',
    memberRelation: '',
    hasGuide: false,
  },

  onShow() {
    this.loadPage();
  },

  loadPage() {
    const state = getState();
    if (!state.profile) {
      wx.switchTab({ url: '/pages/home/index' });
      return;
    }
    const progress = getPregnancyProgress(state.profile);
    const today = getToday();
    const daily = getDailyGuide(progress.contentWeek, today);
    const completed = (state.familyTasks[today] || {})[daily.familyTask.id];
    this.setData({
      ready: true,
      isMother: state.viewerRole === 'mother',
      family: state.family,
      progress,
      familyTask: { ...daily.familyTask, completed: Boolean(completed) },
      hasGuide: progress.hasWeeklyContent,
    });
  },

  createFamily() {
    createFamily();
    this.loadPage();
  },

  onNameInput(e) {
    this.setData({ memberName: e.detail.value });
  },

  onRelationInput(e) {
    this.setData({ memberRelation: e.detail.value });
  },

  addMember() {
    if (!this.data.memberName.trim()) {
      wx.showToast({ title: '请填写家人称呼', icon: 'none' });
      return;
    }
    if (this.data.family.members.length >= 6) {
      wx.showToast({ title: '本机演示最多 5 位家人', icon: 'none' });
      return;
    }
    addFamilyMember(this.data.memberName.trim(), this.data.memberRelation.trim() || '家人');
    this.setData({ memberName: '', memberRelation: '' });
    this.loadPage();
  },

  removeMember(e) {
    removeFamilyMember(e.currentTarget.dataset.id);
    this.loadPage();
  },

  toggleSupportTask() {
    toggleFamilyTask('family-support');
    this.loadPage();
  },

  switchRole(e) {
    setViewerRole(e.currentTarget.dataset.role);
    this.loadPage();
  },
});

import { addDays, getDatePreview, getToday } from '../../utils/pregnancy';
import { getState, saveProfile, setViewerRole } from '../../utils/pregnancyStore';

Page({
  data: {
    isEdit: false,
    hasProfile: false,
    role: 'mother',
    name: '',
    basis: 'lmp',
    date: '',
    maxDate: getToday(),
    preview: null,
  },

  onLoad(options) {
    const state = getState();
    const isEdit = options.edit === '1';
    const profile = state.profile;
    const initialDate = profile ? profile.date : addDays(getToday(), -84);
    this.setData(
      {
        isEdit,
        hasProfile: Boolean(profile),
        name: profile ? profile.name : '',
        basis: profile ? profile.basis : 'lmp',
        date: initialDate,
      },
      () => this.updatePreview(),
    );
  },

  chooseRole(e) {
    const role = e.currentTarget.dataset.role;
    if (role === 'family' && !this.data.hasProfile) {
      wx.showToast({ title: '请先建立本机孕期档案', icon: 'none' });
      return;
    }
    this.setData({ role });
  },

  onNameInput(e) {
    this.setData({ name: e.detail.value });
  },

  chooseBasis(e) {
    const basis = e.currentTarget.dataset.basis;
    if (basis === this.data.basis) return;
    const date = basis === 'due' ? addDays(this.data.date, 280) : addDays(this.data.date, -280);
    this.setData({ basis, date }, () => this.updatePreview());
  },

  onDateChange(e) {
    this.setData({ date: e.detail.value }, () => this.updatePreview());
  },

  updatePreview() {
    const maxDate = this.data.basis === 'lmp' ? getToday() : addDays(getToday(), 280);
    this.setData({ preview: getDatePreview(this.data.basis, this.data.date), maxDate });
  },

  enterAsFamily() {
    setViewerRole('family');
    wx.reLaunch({ url: '/pages/home/index' });
  },

  saveMotherProfile() {
    const { name, basis, date, preview, isEdit } = this.data;
    if (!date || !preview || preview.isFuture) {
      wx.showToast({ title: '请选择不晚于今天的日期', icon: 'none' });
      return;
    }
    if (preview.isPastRange) {
      wx.showToast({ title: '日期超过 42 周，请核对后再保存', icon: 'none' });
      return;
    }

    const before = getState().profile;
    const content =
      isEdit && before
        ? `预产期将由 ${before.basis === 'lmp' ? addDays(before.date, 280) : before.date} 更新为 ${preview.dueDate}`
        : `预计预产期为 ${preview.dueDate}`;
    wx.showModal({
      title: '确认孕期档案',
      content,
      success: (result) => {
        if (!result.confirm) return;
        saveProfile({ name: name || '准妈妈', basis, date, createdAt: before ? before.createdAt : Date.now() });
        setViewerRole('mother');
        wx.showToast({ title: isEdit ? '档案已更新' : '档案已建立', icon: 'success' });
        setTimeout(() => {
          if (isEdit) wx.navigateBack();
          else wx.reLaunch({ url: '/pages/home/index' });
        }, 500);
      },
    });
  },
});

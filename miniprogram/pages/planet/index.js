import { getState } from '../../utils/pregnancyStore';

Page({
  data: { ready: false },

  onShow() {
    const ready = Boolean(getState().profile);
    this.setData({ ready });
    if (!ready) {
      wx.switchTab({ url: '/pages/home/index' });
    }
  },
});

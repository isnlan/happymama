Component({
  data: {
    value: '',
    list: [
      {
        icon: 'home',
        value: 'home',
        label: '主页',
      },
      {
        icon: 'book-open',
        value: 'pregnancy',
        label: '孕期',
      },
      {
        icon: 'earth',
        value: 'planet',
        label: '星球',
      },
      {
        icon: 'usergroup',
        value: 'family',
        label: '家庭',
      },
      {
        icon: 'user',
        value: 'my',
        label: '我的',
      },
    ],
  },
  lifetimes: {
    ready() {
      const pages = getCurrentPages();
      const curPage = pages[pages.length - 1];
      if (curPage) {
        const nameRe = /pages\/(\w+)\/index/.exec(curPage.route);
        if (nameRe === null) return;
        if (nameRe[1] && nameRe) {
          this.setData({
            value: nameRe[1],
          });
        }
      }
    },
  },
  methods: {
    handleChange(e) {
      const { value } = e.detail;
      wx.switchTab({ url: `/pages/${value}/index` });
    },
  },
});

Page({
  data: {
    appList: [],
    loading: true
  },

  onLoad: function (options) {
    this.fetchAppsData();
  },

  fetchAppsData: function() {
    this.setData({ loading: true });

    const app = getApp();
    const { supabaseUrl, supabaseAnonKey } = app.globalData;
    if (!supabaseUrl || !supabaseAnonKey) {
      this.setData({ loading: false });
      wx.showToast({ title: 'Supabase is not configured', icon: 'none' });
      return;
    }

    // 微信小程序中直接使用 wx.request 调用 Supabase REST API
    wx.request({
      url: `${supabaseUrl}/rest/v1/%E5%BA%94%E7%94%A8%E5%BA%93?select=*`,
      method: 'GET',
      header: {
        'apikey': supabaseAnonKey,
        'Authorization': `Bearer ${supabaseAnonKey}`,
        'Content-Type': 'application/json'
      },
      success: (res) => {
        if (res.statusCode === 200 && Array.isArray(res.data)) {
          // 对返回数据根据 id 进行排序，保证顺序正确
          const sortedData = res.data.sort((a, b) => a.id - b.id);
          this.setData({
            appList: sortedData,
            loading: false
          });
        } else {
          console.error('获取应用库失败', res);
          this.setData({ loading: false });
          wx.showToast({
            title: '获取数据失败',
            icon: 'none'
          });
        }
      },
      fail: (err) => {
        console.error('请求发生错误', err);
        this.setData({ loading: false });
        wx.showToast({
          title: '网络请求失败',
          icon: 'none'
        });
      }
    });
  }
});

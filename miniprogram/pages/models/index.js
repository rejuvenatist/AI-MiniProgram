Page({
  data: {
    categoryTables: [],
    loading: true
  },

  onLoad: function (options) {
    this.fetchModelsData();
  },

  fetchModelsData: function() {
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
      url: `${supabaseUrl}/rest/v1/%E5%A4%A7%E6%A8%A1%E5%9E%8B%E5%BA%93?select=*`,
      method: 'GET',
      header: {
        'apikey': supabaseAnonKey,
        'Authorization': `Bearer ${supabaseAnonKey}`,
        'Content-Type': 'application/json'
      },
      success: (res) => {
        if (res.statusCode === 200 && Array.isArray(res.data)) {
          // 对返回数据根据 id 进行排序
          const sortedData = res.data.sort((a, b) => (a.id || 0) - (b.id || 0));
          
          // 按输出类型分流
          const textCodeList = [];
          const imageList = [];
          const videoList = [];
          const voiceList = [];

          sortedData.forEach(item => {
            const output = (item['输出'] || '').toString();
            if (output.includes('图片') || output.includes('图像')) {
              imageList.push(item);
            } else if (output.includes('视频')) {
              videoList.push(item);
            } else if (output.includes('语音') || output.includes('音频')) {
              voiceList.push(item);
            } else {
              // 匹配 文本/代码、文本、代码 等
              textCodeList.push(item);
            }
          });

          // 严格按指定顺序组装：文本/代码、图片、视频、语音
          const categoryTables = [
            { id: 'text', title: '文本/代码', list: textCodeList },
            { id: 'image', title: '图片', list: imageList },
            { id: 'video', title: '视频', list: videoList },
            { id: 'voice', title: '语音', list: voiceList }
          ];

          this.setData({
            categoryTables: categoryTables,
            loading: false
          });
        } else {
          console.error('获取大模型库失败', res);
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

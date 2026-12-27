// app.js
App({
  globalData: {
    supabaseUrl: 'https://anozkmbrewezcjsoikjg.supabase.co',
    supabaseAnonKey: 'sb_publishable_XsqoqafxhGlyh6Uev6pVIg_B58mv7sz',
    // 微信云托管配置
    cloudEnvId: 'prod-d5gvzjw7fa35da984',
    cloudServiceName: 'express-h4bo',
    cloudDomain: 'https://express-h4bo-293370-9-1464192941.sh.run.tcloudbase.com',
    userInfo: null,
    token: null,
    isLoggedIn: false
  },

  onLaunch: function () {
    // 初始化微信云开发（云托管依赖此初始化）
    if (wx.cloud) {
      wx.cloud.init({
        env: this.globalData.cloudEnvId,
        traceUser: true
      });
    }
    // 从本地缓存恢复登录态
    // 先清除旧版本模拟登录的缓存（旧格式字段是 nickName，新格式是 nickname）
    try {
      var cachedUserInfo = wx.getStorageSync('userInfo');
      if (cachedUserInfo && cachedUserInfo.nickName && !cachedUserInfo.nickname) {
        wx.removeStorageSync('userInfo');
        wx.removeStorageSync('token');
      }
    } catch (e) {
      // 清除失败不影响启动
    }

    var userInfo = wx.getStorageSync('userInfo');
    var token = wx.getStorageSync('token');
    if (userInfo && token) {
      this.globalData.userInfo = userInfo;
      this.globalData.token = token;
      this.globalData.isLoggedIn = true;
    }
  },

  // 登录成功后调用
  setLoginState: function (userInfo, token) {
    this.globalData.userInfo = userInfo;
    this.globalData.token = token;
    this.globalData.isLoggedIn = true;
    wx.setStorageSync('userInfo', userInfo);
    wx.setStorageSync('token', token);
  },

  // 退出登录
  logout: function () {
    this.globalData.userInfo = null;
    this.globalData.token = null;
    this.globalData.isLoggedIn = false;
    wx.removeStorageSync('userInfo');
    wx.removeStorageSync('token');
  }
});

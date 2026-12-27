const cloud = require('../../utils/cloud');

Page({
  data: {
    isLoggedIn: false,
    showLoginModal: false,
    agreementChecked: false,
    userInfo: {}
  },

  onLoad: function (options) {
    // 从全局恢复登录态
    const app = getApp();
    if (app.globalData.isLoggedIn && app.globalData.userInfo) {
      const u = app.globalData.userInfo;
      this.setData({
        isLoggedIn: true,
        userInfo: { nickName: u.nickname, avatarUrl: u.avatar_url }
      });
    }

    // 测试云托管连通性
    cloud.call('/api/count', 'POST', { action: 'inc' }).then((res) => {
      console.log('[云托管] 连通成功:', res);
    }).catch((err) => {
      console.warn('[云托管] 连通测试失败（可能服务端接口未就绪）:', err);
    });
  },

  // Intercept navigation
  goToApps: function() {
    if (!this.data.isLoggedIn) {
      this.setData({ showLoginModal: true });
    } else {
      wx.navigateTo({ url: '/pages/apps/index' });
    }
  },

  goToModels: function() {
    if (!this.data.isLoggedIn) {
      this.setData({ showLoginModal: true });
    } else {
      wx.navigateTo({ url: '/pages/models/index' });
    }
  },

  handleUserClick: function() {
    if (!this.data.isLoggedIn) {
      this.setData({ showLoginModal: true });
    }
  },

  // Modal actions
  closeModal: function() {
    this.setData({ showLoginModal: false });
  },

  preventClose: function() {
    // Prevent event bubbling when clicking inside the modal content
  },

  toggleAgreement: function() {
    this.setData({
      agreementChecked: !this.data.agreementChecked
    });
  },

  onWechatLogin: function() {
    if (!this.data.agreementChecked) {
      wx.showToast({
        title: '请先阅读并同意用户协议',
        icon: 'none'
      });
      return;
    }

    // 第一步：wx.login() 获取临时 code
    wx.login({
      success: (loginRes) => {
        if (!loginRes.code) {
          wx.showToast({ title: '登录失败，请重试', icon: 'none' });
          return;
        }

        // 第二步：获取用户信息（昵称、头像）
        wx.getUserProfile({
          desc: '用于展示您的昵称',
          success: (profileRes) => {
            const { nickName, avatarUrl } = profileRes.userInfo;
            // 调用 Supabase Edge Function 进行登录
            this.callWechatLogin(loginRes.code, nickName, avatarUrl);
          },
          fail: (err) => {
            console.error('获取用户信息失败', err);
            // 用户拒绝授权时，仍然用默认昵称尝试登录
            this.callWechatLogin(loginRes.code, '微信用户', '');
          }
        });
      },
      fail: (err) => {
        console.error('wx.login 失败', err);
        wx.showToast({ title: '登录失败，请检查网络', icon: 'none' });
      }
    });
  },

  callWechatLogin: function(code, nickName, avatarUrl) {
    wx.showLoading({ title: '登录中...' });

    var app = getApp();

    wx.request({
      url: app.globalData.supabaseUrl + '/functions/v1/wechat-login',
      method: 'POST',
      header: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + app.globalData.supabaseAnonKey
      },
      data: { code: code, nickName: nickName, avatarUrl: avatarUrl },
      success: (res) => {
        wx.hideLoading();

        if (res.statusCode === 200 && res.data.user) {
          var user = res.data.user;
          var token = res.data.token;

          // 存储到全局和本地缓存
          app.setLoginState(user, token);

          // 更新当前页面状态
          this.setData({
            isLoggedIn: true,
            showLoginModal: false,
            userInfo: { nickName: user.nickname, avatarUrl: user.avatar_url }
          });

          wx.showToast({ title: '登录成功', icon: 'success' });
        } else {
          console.error('登录响应异常:', res);
          wx.showToast({ title: '登录失败，请重试', icon: 'none' });
        }
      },
      fail: (err) => {
        wx.hideLoading();
        console.error('登录网络请求失败:', err);
        wx.showToast({ title: '网络请求失败，请检查网络', icon: 'none' });
      }
    });
  }
});

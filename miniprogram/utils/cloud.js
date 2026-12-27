/**
 * 微信云托管 callContainer 封装
 * 使用方式：
 *   const cloud = require('../../utils/cloud');
 *   cloud.call('/api/count', 'POST', { action: 'inc' }).then(res => {...});
 */

const app = getApp();

/**
 * 调用云托管服务
 * @param {string} path    - 接口路径，如 '/api/count'
 * @param {string} method  - 请求方法 GET/POST/PUT/DELETE
 * @param {object} data    - 请求参数
 * @param {object} options - 可选配置 { header: {}, timeout: 3000 }
 * @returns {Promise}
 */
function call(path, method, data, options) {
  return new Promise((resolve, reject) => {
    wx.cloud.callContainer({
      config: {
        env: app.globalData.cloudEnvId
      },
      path: path,
      header: Object.assign({
        'X-WX-SERVICE': app.globalData.cloudServiceName,
        'Content-Type': 'application/json'
      }, (options && options.header) || {}),
      method: method || 'POST',
      data: data || {},
      timeout: (options && options.timeout) || 10000,
      success: (res) => {
        resolve(res);
      },
      fail: (err) => {
        console.error('[云托管] 调用失败:', err);
        reject(err);
      }
    });
  });
}

module.exports = {
  call: call
};

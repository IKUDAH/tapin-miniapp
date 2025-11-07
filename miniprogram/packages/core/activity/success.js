// success.js
Page({
  data: {
    successMessage: '报名成功！',
    activityDetails: {}
  },

  onLoad(options) {
    // 获取活动详情
    this.setData({
      activityDetails: options // 假设活动详情通过参数传递
    });
  },

  onShareAppMessage() {
    return {
      title: '活动报名成功',
      path: '/pages/activity/success'
    };
  }
});
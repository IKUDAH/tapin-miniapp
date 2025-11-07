// rankings.js - 球队排名页面逻辑

Page({
  data: {
    rankings: [], // 存储球队排名数据
  },

  onLoad: function() {
    this.fetchRankings();
  },

  fetchRankings: function() {
    // 调用云函数获取排名数据
    wx.cloud.callFunction({
      name: 'getStats',
      data: {},
      success: res => {
        this.setData({
          rankings: res.result.data || []
        });
      },
      fail: err => {
        console.error('获取排名数据失败', err);
      }
    });
  }
});
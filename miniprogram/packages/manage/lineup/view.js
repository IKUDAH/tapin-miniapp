// pages/lineup/view.js
Page({
  data: {
    lineup: {
      matchTitle: "周末友谊赛",
      startAt: "2025-11-15 15:00",
      venue: "TapIn Arena",
      note: "请提前 15 分钟集合，统一热身。"
    },
    starters: [
      { name: "球员 A", position: "前锋", number: 9 },
      { name: "球员 B", position: "中场", number: 8 },
      { name: "球员 C", position: "后卫", number: 4 },
      { name: "球员 D", position: "守门员", number: 1 }
    ],
    bench: [
      { name: "球员 E", position: "前锋", number: 11 },
      { name: "球员 F", position: "中场", number: 14 }
    ]
  },

  onLoad: function(options) {
    this.setData({
      activityId: options.activityId
    });
    this.fetchLineup();
  },

  fetchLineup: function() {
    const that = this;
    wx.cloud.callFunction({
      name: 'getActivity',
      data: {
        activityId: this.data.activityId
      },
      success: function(res) {
        if (res.result) {
          that.setData({
            lineup: res.result.lineup
          });
        } else {
          wx.showToast({
            title: '获取阵容失败',
            icon: 'none'
          });
        }
      },
      fail: function() {
        wx.showToast({
          title: '网络错误',
          icon: 'none'
        });
      }
    });
  }
});
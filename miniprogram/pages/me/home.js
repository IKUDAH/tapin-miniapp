// home.js - 个人主页逻辑
Page({
  data: {
    user: {
      nickname: "球员 A",
      avatar: "",
      stats: {
        totalMatches: 0,
        totalGoals: 0
      }
    },
    shortcuts: [
      { text: "我的报名", icon: "📝", target: "/packages/profile/me/stats" },
      { text: "创建活动", icon: "⚽", target: "/pages/activity/create" },
      { text: "阵容管理", icon: "📋", target: "/packages/manage/lineup/manage" }
    ]
  },
  handleNavigate(e) {
    const { url } = e.currentTarget.dataset;
    if (!url) {
      wx.showToast({ title: "暂未开放", icon: "none" });
      return;
    }
    wx.navigateTo({ url });
  }
});
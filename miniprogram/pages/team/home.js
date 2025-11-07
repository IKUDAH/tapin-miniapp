// home.js - 球队主页逻辑
Page({
  data: {
    team: {
      name: "TapIn FC",
      slogan: "Together We Play Better",
      memberCount: 24,
      manager: "教练 Lee"
    },
    upcoming: [
      {
        _id: "a1",
        title: "周末友谊赛",
        startAt: "2025-11-15 15:00",
        venue: "TapIn Arena"
      },
      {
        _id: "a2",
        title: "体能训练营",
        startAt: "2025-11-20 19:30",
        venue: "TapIn Training Center"
      }
    ]
  },
  handleOpen(e) {
    const { id } = e.currentTarget.dataset;
    wx.navigateTo({ url: `/pages/activity/detail?id=${id}` });
  }
});
// stats.js
Page({
  data: {
    summary: {
      totalSignups: 8,
      totalAttended: 6,
      attendanceRate: "75%"
    },
    recent: [
      { title: "周末友谊赛", status: "已参加", date: "2025-11-10" },
      { title: "体能训练营", status: "已报名", date: "2025-11-20" }
    ]
  },
  handleBack() {
    wx.navigateBack({ delta: 1 });
  }
});
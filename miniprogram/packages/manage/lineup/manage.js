// lineup/manage.js
Page({
  data: {
    lineup: {
      matchTitle: "周末友谊赛",
      startAt: "2025-11-15 15:00",
      venue: "TapIn Arena"
    },
    starters: [
      { name: "球员 A", position: "前锋" },
      { name: "球员 B", position: "中场" },
      { name: "球员 C", position: "后卫" }
    ],
    bench: [
      { name: "球员 D", position: "前锋" },
      { name: "球员 E", position: "守门员" }
    ]
  },
  handlePublish() {
    wx.showToast({ title: "发布阵容占位", icon: "none" });
  },
  handlePreview() {
    wx.navigateTo({ url: "/packages/manage/lineup/view" });
  },
  handleEditStarter() {
    wx.showToast({ title: "编辑首发占位", icon: "none" });
  },
  handleEditBench() {
    wx.showToast({ title: "编辑替补占位", icon: "none" });
  }
});
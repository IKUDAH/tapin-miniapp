const { activityMap } = require("../../../utils/activity");

const findActivityById = id => {
  const custom = wx.getStorageSync("customActivities") || [];
  return activityMap[id] || custom.find(item => item._id === id) || null;
};

Page({
  data: {
    summary: {
      totalSignups: 0,
      totalAttended: 0,
      attendanceRate: "0%"
    },
    recent: []
  },
  onShow() {
    const signedMap = wx.getStorageSync("signedActivities") || {};
    const ids = Object.keys(signedMap);
    const recent = ids
      .map(id => findActivityById(id))
      .filter(Boolean)
      .map(item => ({
        title: item.title,
        status: "已报名",
        date: item.startAt,
        id: item._id
      }));
    this.setData({
      recent,
      summary: {
        totalSignups: recent.length,
        totalAttended: 0,
        attendanceRate: "0%"
      }
    });
  },
  handleBack() {
    wx.navigateBack({ delta: 1 });
  },
  handleOpen(e) {
    const { id } = e.currentTarget.dataset;
    if (id) {
      wx.navigateTo({ url: `/pages/activity/detail?id=${id}` });
    }
  }
});
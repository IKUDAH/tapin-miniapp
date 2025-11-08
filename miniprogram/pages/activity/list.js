const { activities: activitySeeds } = require("../../utils/activity");

const getSignedMap = () => wx.getStorageSync("signedActivities") || {};
const getCustomActivities = () => wx.getStorageSync("customActivities") || [];

Page({
  data: {
    activities: []
  },
  onLoad() {
    this.refreshActivities();
  },
  handleOpen(e) {
    const { id } = e.currentTarget.dataset;
    const activity = this.data.activities.find(item => item._id === id);
    if (activity) {
      wx.setStorage({
        key: "recentActivity",
        data: { ...activity }
      });
    }
    wx.navigateTo({
      url: `/pages/activity/detail?id=${id}`
    });
  },
  onShow() {
    this.refreshActivities();
  },
  onPullDownRefresh() {
    this.refreshActivities(true);
    wx.stopPullDownRefresh();
    wx.showToast({ title: "列表已更新", icon: "success", duration: 600 });
  },
  refreshActivities(isRefresh = false) {
    const signedMap = getSignedMap();
    const custom = getCustomActivities();
    const seeds = isRefresh
      ? activitySeeds.map((item, index) => ({
          ...item,
          signed: Math.min(item.quota, item.signed + (index % 2 === 0 ? 1 : 0))
        }))
      : activitySeeds;

    const merged = [...custom, ...seeds].map(item => ({
      ...item,
      isSigned: !!signedMap[item._id]
    }));

    this.setData({ activities: merged });
  }
});
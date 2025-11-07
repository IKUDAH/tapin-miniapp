const { activities: activitySeeds } = require("../../utils/activity");

const getSignedMap = () => wx.getStorageSync("signedActivities") || {};

Page({
  data: {
    activities: activitySeeds.map(item => ({ ...item, isSigned: false }))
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
    const signedMap = getSignedMap();
    const withStatus = this.data.activities.map(item => ({
      ...item,
      isSigned: !!signedMap[item._id]
    }));
    wx.getStorage({
      key: "recentActivity",
      success: ({ data }) => {
        if (data && data._id) {
          const exists = withStatus.some(item => item._id === data._id);
          const updated = exists
            ? withStatus.map(item =>
                item._id === data._id
                  ? { ...item, ...data, isSigned: !!signedMap[data._id] }
                  : item
              )
            : [{ ...data, isSigned: !!signedMap[data._id] }, ...withStatus];
          this.setData({ activities: updated });
        } else {
          this.setData({ activities: withStatus });
        }
      },
      fail: () => {
        this.setData({ activities: withStatus });
      }
    });
  },
  onPullDownRefresh() {
    const refreshed = activitySeeds.map((item, index) => ({
      ...item,
      signed: Math.min(item.quota, item.signed + (index % 2 === 0 ? 1 : 0)),
      isSigned: !!getSignedMap()[item._id]
    }));
    this.setData({ activities: refreshed });
    wx.stopPullDownRefresh();
    wx.showToast({ title: "列表已更新", icon: "success", duration: 600 });
  }
});
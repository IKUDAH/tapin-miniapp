// detail.js - 活动详情页面逻辑

const { activityMap } = require("../../utils/activity");

Page({
  data: {
    activity: null,
    isSigned: false
  },
  onLoad(options) {
    const { id = "" } = options;
    const activity = activityMap[id];
    if (!activity) {
      wx.showToast({ title: "活动不存在", icon: "none" });
      setTimeout(() => wx.navigateBack({ delta: 1 }), 600);
      return;
    }
    const signedMap = wx.getStorageSync("signedActivities") || {};
    this.setData({
      activity: { ...activity },
      isSigned: !!signedMap[id]
    });
    wx.setNavigationBarTitle({ title: activity.title });
  },
  onShow() {
    if (this.data.activity) return;
    wx.getStorage({
      key: "recentActivity",
      success: ({ data }) => {
        if (data && data._id) {
          const mapped = activityMap[data._id] || data;
          this.setData({ activity: { ...mapped } });
          wx.setNavigationBarTitle({ title: mapped.title });
        }
      }
    });
  },
  handleToggleSignup() {
    const activity = this.data.activity;
    if (!activity) return;

    const { isSigned } = this.data;
    const nextSigned = Math.max(0, Math.min(activity.quota, activity.signed + (isSigned ? -1 : 1)));
    const updatedActivity = { ...activity, signed: nextSigned };
    const signedMap = wx.getStorageSync("signedActivities") || {};

    if (isSigned) {
      delete signedMap[activity._id];
    } else {
      signedMap[activity._id] = true;
    }

    this.setData({
      isSigned: !isSigned,
      activity: updatedActivity
    });

    wx.setStorage({
      key: "signedActivities",
      data: signedMap
    });
    wx.setStorage({
      key: "recentActivity",
      data: updatedActivity
    });

    wx.showToast({
      title: isSigned ? "取消报名占位" : "报名成功占位",
      icon: "none"
    });
  },
  onShareAppMessage() {
    const { activity } = this.data;
    if (!activity) return {};
    return {
      title: `${activity.title} - TapIn 活动`,
      path: `/pages/activity/detail?id=${activity._id}`
    };
  }
});
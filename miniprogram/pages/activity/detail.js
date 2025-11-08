// detail.js - 活动详情页面逻辑

const { activityMap } = require("../../utils/activity");

const findActivityById = id => {
  if (!id) return null;
  const custom = wx.getStorageSync("customActivities") || [];
  return activityMap[id] || custom.find(item => item._id === id) || null;
};

Page({
  data: {
    activity: null,
    isSigned: false,
    isCustom: false
  },
  onLoad(options) {
    const { id = "" } = options;
    const activity = findActivityById(id);
    if (!activity) {
      wx.showToast({ title: "活动不存在", icon: "none" });
      setTimeout(() => wx.navigateBack({ delta: 1 }), 600);
      return;
    }
    const signedMap = wx.getStorageSync("signedActivities") || {};
    const custom = wx.getStorageSync("customActivities") || [];
    const isCustom = custom.some(item => item._id === id);
    this.setData({
      activity: { ...activity },
      isSigned: !!signedMap[id],
      isCustom
    });
    wx.setNavigationBarTitle({ title: activity.title });
  },
  onShow() {
    const currentId = this.data.activity ? this.data.activity._id : "";
    const recent = wx.getStorageSync("recentActivity");
    const targetId = currentId || (recent && recent._id) || "";
    if (!targetId) return;

    const mapped = findActivityById(targetId) || recent;
    if (!mapped) return;

    const signedMap = wx.getStorageSync("signedActivities") || {};
    const custom = wx.getStorageSync("customActivities") || [];
    const isCustom = custom.some(item => item._id === targetId);

    this.setData({
      activity: { ...mapped },
      isSigned: !!signedMap[targetId],
      isCustom
    });
    wx.setNavigationBarTitle({ title: mapped.title });
  },
  handleToggleSignup() {
    const activity = this.data.activity;
    if (!activity) return;

    if (!this.data.isSigned && activity.signed >= activity.quota) {
      wx.showToast({ title: "名额已满，无法报名", icon: "none" });
      return;
    }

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

    wx.setStorage({ key: "signedActivities", data: signedMap });
    wx.setStorage({ key: "recentActivity", data: updatedActivity });

    if (this.data.isCustom) {
      const custom = wx.getStorageSync("customActivities") || [];
      const nextCustom = custom.map(item => (item._id === activity._id ? updatedActivity : item));
      wx.setStorage({ key: "customActivities", data: nextCustom });
    }

    wx.showToast({
      title: isSigned ? "取消报名占位" : "报名成功占位",
      icon: "none"
    });
  },
  handleEdit() {
    if (!this.data.isCustom || !this.data.activity) return;
    wx.navigateTo({ url: `/pages/activity/create?id=${this.data.activity._id}` });
  },
  handleDelete() {
    if (!this.data.isCustom || !this.data.activity) return;
    const { activity } = this.data;
    const custom = wx.getStorageSync("customActivities") || [];
    const nextCustom = custom.filter(item => item._id !== activity._id);
    wx.setStorage({ key: "customActivities", data: nextCustom });

    const signedMap = wx.getStorageSync("signedActivities") || {};
    if (signedMap[activity._id]) {
      delete signedMap[activity._id];
      wx.setStorage({ key: "signedActivities", data: signedMap });
    }

    const recent = wx.getStorageSync("recentActivity");
    if (recent && recent._id === activity._id) {
      wx.removeStorage({ key: "recentActivity" });
    }

    wx.showToast({ title: "活动已删除", icon: "none" });
    setTimeout(() => wx.navigateBack({ delta: 1 }), 600);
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
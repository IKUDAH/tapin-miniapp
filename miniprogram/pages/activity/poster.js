const { getActivityById } = require("../../utils/activity");

Page({
  data: {
    activity: null
  },
  onLoad(options) {
    const { id = "" } = options;
    const activity = getActivityById(id);
    if (!activity) {
      wx.showToast({ title: "活动不存在", icon: "none" });
      setTimeout(() => wx.navigateBack({ delta: 1 }), 600);
      return;
    }
    this.setData({ activity });
  },
  handleSavePoster() {
    wx.showToast({ title: "海报保存占位", icon: "none" });
  },
  handleShareImage() {
    wx.showToast({ title: "分享海报占位", icon: "none" });
  },
  handleCopyText() {
    const { activity } = this.data;
    if (!activity) return;
    const text = [
      `活动：${activity.title}`,
      `时间：${activity.startAt || "待定"}`,
      `地点：${activity.venue}`,
      `名额：${activity.quota > 0 ? activity.quota : "无限制"}`,
      `说明：${activity.description}`
    ].join("\n");
    wx.setClipboardData({
      data: text,
      success: () => {
        wx.showToast({ title: "已复制活动信息", icon: "none" });
      }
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
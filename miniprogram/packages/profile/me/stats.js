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
    signedList: [],
    waitlist: []
  },
  onShow() {
    const signedMap = wx.getStorageSync("signedActivities") || {};
    const waitlistMap = wx.getStorageSync("waitlistActivities") || {};
    const attendedMap = wx.getStorageSync("attendedActivities") || {};

    const signedIds = Object.keys(signedMap);
    const waitlistIds = Object.keys(waitlistMap);

    const signedList = signedIds
      .map(id => findActivityById(id))
      .filter(Boolean)
      .map(item => {
        const attended = !!attendedMap[item._id];
        return {
          title: item.title,
          status: attended ? "已报名｜已到场" : "已报名",
          date: item.startAt,
          id: item._id,
          attended
        };
      });

    const waitlist = waitlistIds
      .filter(id => !signedMap[id])
      .map(id => findActivityById(id))
      .filter(Boolean)
      .map(item => ({
        title: item.title,
        status: "候补中",
        date: item.startAt,
        id: item._id
      }));

    const totalAttended = signedList.filter(item => item.attended).length;
    const attendanceRate = signedList.length
      ? `${Math.round((totalAttended / signedList.length) * 100)}%`
      : "0%";

    this.setData({
      signedList,
      waitlist,
      summary: {
        totalSignups: signedList.length,
        totalAttended,
        attendanceRate,
        waitlistCount: waitlist.length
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
  },
  handleToggleAttend(e) {
    const { id } = e.currentTarget.dataset;
    if (!id) return;

    const attendedMap = wx.getStorageSync("attendedActivities") || {};
    const nextAttended = !attendedMap[id];

    if (nextAttended) {
      attendedMap[id] = true;
    } else {
      delete attendedMap[id];
    }
    wx.setStorage({ key: "attendedActivities", data: attendedMap });

    const signedList = this.data.signedList.map(item =>
      item.id === id
        ? {
            ...item,
            attended: nextAttended,
            status: nextAttended ? "已报名｜已到场" : "已报名"
          }
        : item
    );

    const totalAttended = signedList.filter(item => item.attended).length;
    const attendanceRate = signedList.length
      ? `${Math.round((totalAttended / signedList.length) * 100)}%`
      : "0%";

    this.setData({
      signedList,
      summary: {
        ...this.data.summary,
        totalSignups: signedList.length,
        totalAttended,
        attendanceRate
      }
    });

    wx.showToast({
      title: nextAttended ? "已标记到场" : "已取消到场",
      icon: "none"
    });
  },
  handleBackupData() {
    const payload = {
      signedActivities: wx.getStorageSync("signedActivities") || {},
      waitlistActivities: wx.getStorageSync("waitlistActivities") || {},
      attendedActivities: wx.getStorageSync("attendedActivities") || {},
      customActivities: wx.getStorageSync("customActivities") || []
    };
    wx.setClipboardData({
      data: JSON.stringify(payload, null, 2),
      success: () => wx.showToast({ title: "数据已复制", icon: "none" }),
      fail: () => wx.showToast({ title: "复制失败", icon: "none" })
    });
  },
  handleRestoreData() {
    wx.showModal({
      title: "恢复数据",
      content: "请粘贴之前备份的 JSON 数据。",
      editable: true,
      placeholderText: "粘贴 JSON 字符串",
      confirmText: "恢复",
      success: res => {
        if (!res.confirm || !res.content) return;
        try {
          const parsed = JSON.parse(res.content);
          if (parsed.customActivities) {
            wx.setStorageSync("customActivities", parsed.customActivities);
          }
          if (parsed.signedActivities) {
            wx.setStorageSync("signedActivities", parsed.signedActivities);
          }
          if (parsed.waitlistActivities) {
            wx.setStorageSync("waitlistActivities", parsed.waitlistActivities);
          }
          if (parsed.attendedActivities) {
            wx.setStorageSync("attendedActivities", parsed.attendedActivities);
          }
          wx.showToast({ title: "恢复完成", icon: "none" });
          this.onShow();
        } catch (err) {
          wx.showToast({ title: "数据格式错误", icon: "none" });
        }
      }
    });
  }
});
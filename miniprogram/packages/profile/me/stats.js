const { activities: activitySeeds } = require("../../../utils/activity");
const { showError, getLogs, clearLogs } = require("../../../utils/feedback");

const parseStart = val => {
  if (!val || val === "待定") return null;
  const normalized = val.replace("T", " ").trim();
  let stamp = Date.parse(normalized.replace(/-/g, "/"));
  if (Number.isNaN(stamp)) {
    const [datePart, timePart = "00:00"] = normalized.split(" ");
    const [y, m, d] = datePart.split(/[-/]/).map(Number);
    if (!y || !m || !d) return null;
    const [h = 0, mi = 0] = timePart.split(":").map(Number);
    stamp = new Date(y, m - 1, d, h, mi, 0, 0).getTime();
  }
  return Number.isNaN(stamp) ? null : stamp;
};

Page({
  data: {
    summary: {
      totalSignups: 0,
      totalAttended: 0,
      attendanceRate: "0%"
    },
    signedList: [],
    waitlist: [],
    analytics: {
      totalSigned: 0,
      upcomingSigned: 0,
      attendedCount: 0,
      waitlistCount: 0,
      customActivities: 0,
      conversionRate: "0%",
      nextActivity: null
    },
    errorLogs: [],
    showLogPanel: false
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

    this.updateAnalytics();
    this.loadErrorLogs();
  },
  updateAnalytics() {
    const signedMap = wx.getStorageSync("signedActivities") || {};
    const waitlistMap = wx.getStorageSync("waitlistActivities") || {};
    const attendedMap = wx.getStorageSync("attendedActivities") || {};
    const customActivities = wx.getStorageSync("customActivities") || [];

    const allActivities = [
      ...activitySeeds.map(item => ({ ...item, isCustom: false })),
      ...customActivities.map(item => ({ ...item, isCustom: true }))
    ];

    const now = Date.now();
    const signedIds = Object.keys(signedMap || {});
    const waitlistIds = Object.keys(waitlistMap || {});
    const attendedIds = Object.keys(attendedMap || {});

    const signedActivities = allActivities
      .filter(item => signedIds.includes(item._id))
      .map(item => ({ ...item, stamp: parseStart(item.startAt) }))
      .filter(item => item.stamp);

    const upcomingSigned = signedActivities.filter(item => item.stamp >= now).length;

    const upcomingAll = allActivities
      .map(item => ({ ...item, stamp: parseStart(item.startAt) }))
      .filter(item => item.stamp && item.stamp >= now)
      .sort((a, b) => a.stamp - b.stamp);

    const nextActivity = upcomingAll[0]
      ? {
          title: upcomingAll[0].title,
          startAt: upcomingAll[0].startAt,
          venue: upcomingAll[0].venue
        }
      : null;

    const conversionRate =
      signedIds.length === 0
        ? "0%"
        : `${Math.round((attendedIds.length / signedIds.length) * 100)}%`;

    this.setData({
      analytics: {
        totalSigned: signedIds.length,
        upcomingSigned,
        attendedCount: attendedIds.length,
        waitlistCount: waitlistIds.length,
        customActivities: customActivities.length,
        conversionRate,
        nextActivity
      }
    });
  },
  loadErrorLogs() {
    try {
      const logs = getLogs();
      this.setData({ errorLogs: logs });
    } catch (err) {
      showError("读取日志失败", "profile.logs.load", err);
    }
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
  },
  handleToggleLogPanel() {
    this.setData({ showLogPanel: !this.data.showLogPanel });
  },
  handleClearLogs() {
    clearLogs();
    this.setData({ errorLogs: [], showLogPanel: false });
    wx.showToast({ title: "已清空日志", icon: "none" });
  },
  filters: {
    formatTime(timestamp) {
      const date = new Date(timestamp);
      const y = date.getFullYear();
      const m = String(date.getMonth() + 1).padStart(2, "0");
      const d = String(date.getDate()).padStart(2, "0");
      const h = String(date.getHours()).padStart(2, "0");
      const min = String(date.getMinutes()).padStart(2, "0");
      return `${y}-${m}-${d} ${h}:${min}`;
    }
  }
});
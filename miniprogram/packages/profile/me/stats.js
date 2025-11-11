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

const formatTimestamp = timestamp => {
  if (!timestamp) return "";
  const date = new Date(timestamp);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  const h = String(date.getHours()).padStart(2, "0");
  const mi = String(date.getMinutes()).padStart(2, "0");
  return `${y}-${m}-${d} ${h}:${mi}`;
};

const normalizeIds = data => {
  if (!data) return [];
  if (Array.isArray(data)) {
    return data
      .map(item => {
        if (typeof item === "string") return item;
        if (item && typeof item === "object") return item._id || item.id || item.activityId;
        return "";
      })
      .filter(Boolean);
  }
  if (typeof data === "object") {
    return Object.keys(data).filter(key => {
      const value = data[key];
      if (typeof value === "boolean") return value;
      if (value && typeof value === "object") {
        return value.active !== false;
      }
      return !!value;
    });
  }
  return [];
};

Page({
  data: {
    summary: {
      totalSigned: 0,
      attendedCount: 0,
      conversionRate: "0%"
    },
    insights: {
      upcomingSigned: 0,
      waitlistCount: 0,
      customActivities: 0,
      nextActivity: null
    },
    errorLogs: [],
    showLogPanel: false,
    signedList: [],
    waitlistList: []
  },
  onShow() {
    this.updateAnalytics();
    this.loadErrorLogs();
  },
  updateAnalytics() {
    try {
      const signedRaw = wx.getStorageSync("signedActivities");
      const waitlistRaw = wx.getStorageSync("waitlistActivities");
      const attendedRaw = wx.getStorageSync("attendedActivities");
      const customRaw = wx.getStorageSync("customActivities");

      const signedIds = normalizeIds(signedRaw);
      const waitlistIds = normalizeIds(waitlistRaw);
      const attendedIds = normalizeIds(attendedRaw);
      const customActivities = Array.isArray(customRaw) ? customRaw : [];

      const signedIdSet = new Set(signedIds);
      const waitlistIdSet = new Set(waitlistIds);
      const attendedIdSet = new Set(attendedIds);

      const allActivities = [
        ...activitySeeds.map(item => ({ ...item, isCustom: false })),
        ...customActivities.map(item => ({ ...item, isCustom: true }))
      ];

      const activityMap = allActivities.reduce((acc, item) => {
        acc[item._id] = item;
        return acc;
      }, {});

      const now = Date.now();

      const enhanceRecord = (activity, status, attended) => {
        const stamp = parseStart(activity.startAt);
        return {
          _id: activity._id,
          title: activity.title,
          startAt: activity.startAt,
          venue: activity.venue,
          fee: activity.fee,
          quota: activity.quota,
          signed: activity.signed,
          stamp,
          isAttended: attended,
          status: attended ? "已到场" : status
        };
      };

      const signedRecords = signedIds
        .map(id => activityMap[id])
        .filter(Boolean)
        .map(item => enhanceRecord(item, "已报名", attendedIdSet.has(item._id)))
        .sort((a, b) => (a.stamp || Infinity) - (b.stamp || Infinity));

      const waitlistRecords = waitlistIds
        .filter(id => !signedIdSet.has(id))
        .map(id => activityMap[id])
        .filter(Boolean)
        .map(item => enhanceRecord(item, "候补中", false))
        .sort((a, b) => (a.stamp || Infinity) - (b.stamp || Infinity));

      const upcomingSigned = signedRecords.filter(item => item.stamp && item.stamp >= now).length;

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

      const waitedOnly = waitlistRecords.length;

      const conversionRate =
        signedIds.length === 0
          ? "0%"
          : `${Math.round((attendedIds.filter(id => signedIdSet.has(id)).length / signedIds.length) * 100)}%`;

      this.setData({
        summary: {
          totalSigned: signedIds.length,
          attendedCount: attendedIdSet.size,
          conversionRate
        },
        insights: {
          upcomingSigned,
          waitlistCount: waitedOnly,
          customActivities: customActivities.length,
          nextActivity
        },
        signedList: signedRecords,
        waitlistList: waitlistRecords
      });
    } catch (err) {
      showError("统计信息更新失败", "profile.analytics.update", err);
    }
  },
  loadErrorLogs() {
    try {
      const logs = getLogs().map(log => ({
        ...log,
        displayTime: formatTimestamp(log.time)
      }));
      this.setData({ errorLogs: logs });
    } catch (err) {
      showError("读取日志失败", "profile.logs.load", err);
    }
  },
  handleToggleLogPanel() {
    this.setData({ showLogPanel: !this.data.showLogPanel });
  },
  handleClearLogs() {
    clearLogs();
    this.setData({ errorLogs: [], showLogPanel: false });
    wx.showToast({ title: "已清空日志", icon: "none" });
  },
  handleToggleAttend(e) {
    const { id } = e.currentTarget.dataset;
    if (!id) return;

    const raw = wx.getStorageSync("attendedActivities");
    let map = {};

    if (Array.isArray(raw)) {
      raw.forEach(entry => {
        if (typeof entry === "string") {
          map[entry] = true;
        } else if (entry && typeof entry === "object") {
          const key = entry._id || entry.id || entry.activityId;
          if (key) map[key] = entry.active !== false;
        }
      });
    } else if (raw && typeof raw === "object") {
      map = { ...raw };
    }

    if (map[id]) {
      delete map[id];
      wx.showToast({ title: "已取消到场", icon: "none" });
    } else {
      map[id] = true;
      wx.showToast({ title: "已标记到场", icon: "none" });
    }

    wx.setStorageSync("attendedActivities", map);
    this.updateAnalytics();
  }
});
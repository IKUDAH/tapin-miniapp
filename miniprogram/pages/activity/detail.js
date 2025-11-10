// detail.js - 活动详情页面逻辑

const { getActivityById } = require("../../utils/activity");
const { showError } = require("../../utils/feedback");

const parseStart = val => {
  if (!val || val === "待定") return Infinity;
  const stamp = Date.parse(val.replace(/-/g, "/"));
  return Number.isNaN(stamp) ? Infinity : stamp;
};

const formatCountdown = stamp => {
  const diff = stamp - Date.now();
  if (diff <= 0) return "活动已开始";
  const hours = Math.floor(diff / (60 * 60 * 1000));
  const minutes = Math.floor((diff % (60 * 60 * 1000)) / (60 * 1000));
  return `即将开始 · ${hours} 小时 ${minutes} 分`;
};

const toICSDate = value => {
  if (!value || value === "待定") return "";
  const stamp = Date.parse(value.replace(/-/g, "/"));
  if (Number.isNaN(stamp)) return "";
  return new Date(stamp).toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
};

const formatActivity = activity => {
  if (!activity) return activity;
  const quota = Number(activity.quota) || 0;
  const signed = Number(activity.signed) || 0;
  const remaining = quota > 0 ? Math.max(0, quota - signed) : 0;
  let remainingStatus = "enough";
  if (quota > 0) {
    if (remaining === 0) remainingStatus = "full";
    else if (remaining <= 3) remainingStatus = "low";
  }
  const startStamp = parseStart(activity.startAt);
  return { ...activity, remaining, remainingStatus, startStamp };
};

const stripDerived = activity => {
  if (!activity) return activity;
  const { remaining, remainingStatus, startStamp, ...rest } = activity;
  return rest;
};

const getUserTeams = () => {
  const data = wx.getStorageSync("myTeams");
  return Array.isArray(data) ? data.map(item => item.id) : [];
};

Page({
  data: {
    activity: null,
    isSigned: false,
    isCustom: false,
    isWaitlisted: false,
    isAttended: false,
    countdownText: "",
    teamAllowed: true
  },
  onLoad(options) {
    const { id = "" } = options;
    const activity = getActivityById(id);
    if (!activity) {
      wx.showToast({ title: "活动不存在", icon: "none" });
      setTimeout(() => wx.navigateBack({ delta: 1 }), 600);
      return;
    }
    const signedMap = wx.getStorageSync("signedActivities") || {};
    const waitlistMap = wx.getStorageSync("waitlistActivities") || {};
    const attendedMap = wx.getStorageSync("attendedActivities") || {};
    const custom = wx.getStorageSync("customActivities") || [];
    const isCustom = custom.some(item => item._id === id);
    const userTeams = getUserTeams();
    const visibility = activity.visibility || "public";
    const teamAllowed =
      visibility !== "team_only" || userTeams.includes(activity.teamId || "");
    this.setData({
      activity: formatActivity({ ...activity }),
      isSigned: !!signedMap[id],
      isWaitlisted: !!waitlistMap[id],
      isAttended: !!attendedMap[id],
      isCustom,
      teamAllowed
    });
    wx.setNavigationBarTitle({ title: activity.title });
    this.bootstrapCountdown(formatActivity({ ...activity }));
  },
  onShow() {
    const currentId = this.data.activity ? this.data.activity._id : "";
    const recent = stripDerived(wx.getStorageSync("recentActivity"));
    const targetId = currentId || (recent && recent._id) || "";
    if (!targetId) return;

    const mapped = getActivityById(targetId) || recent;
    if (!mapped) return;

    const signedMap = wx.getStorageSync("signedActivities") || {};
    const waitlistMap = wx.getStorageSync("waitlistActivities") || {};
    const attendedMap = wx.getStorageSync("attendedActivities") || {};
    const custom = wx.getStorageSync("customActivities") || [];
    const isCustom = custom.some(item => item._id === targetId);

    this.setData({
      activity: formatActivity({ ...mapped }),
      isSigned: !!signedMap[targetId],
      isWaitlisted: !!waitlistMap[targetId],
      isAttended: !!attendedMap[targetId],
      isCustom
    });
    wx.setNavigationBarTitle({ title: mapped.title });
    this.bootstrapCountdown(formatActivity({ ...mapped }));
  },
  onUnload() {
    this.clearCountdown();
  },
  onHide() {
    this.clearCountdown();
  },
  bootstrapCountdown(activity) {
    this.clearCountdown();
    if (!activity) return;
    const { startStamp } = activity;
    if (startStamp === Infinity) {
      this.setData({ countdownText: "" });
      return;
    }
    const diff = startStamp - Date.now();
    if (diff > 24 * 60 * 60 * 1000) {
      this.setData({ countdownText: "" });
      return;
    }
    this.setData({ countdownText: formatCountdown(startStamp) });
    this.countdownTimer = setInterval(() => {
      const text = formatCountdown(startStamp);
      this.setData({ countdownText: text });
      if (text === "活动已开始") {
        this.clearCountdown();
      }
    }, 60000);
  },
  clearCountdown() {
    if (this.countdownTimer) {
      clearInterval(this.countdownTimer);
      this.countdownTimer = null;
    }
  },
  handleToggleSignup() {
    const activity = this.data.activity;
    if (!activity) return;

    if (!this.data.isSigned && activity.signed >= activity.quota && activity.quota > 0) {
      wx.showToast({ title: "名额已满，无法报名", icon: "none" });
      return;
    }

    const { isSigned } = this.data;
    const base = stripDerived(activity);
    const nextSigned = isSigned ? Math.max(0, base.signed - 1) : base.signed + 1;
    const updatedBase = { ...base, signed: nextSigned };
    const formatted = formatActivity(updatedBase);
    this.setData({
      isSigned: !isSigned,
      isWaitlisted: false,
      activity: formatted
    });
    this.bootstrapCountdown(formatted);

    const signedMap = wx.getStorageSync("signedActivities") || {};
    const waitlistMap = wx.getStorageSync("waitlistActivities") || {};

    if (isSigned) {
      delete signedMap[base._id];
    } else {
      signedMap[base._id] = true;
      if (waitlistMap[base._id]) {
        delete waitlistMap[base._id];
      }
    }

    wx.setStorage({ key: "signedActivities", data: signedMap });
    wx.setStorage({ key: "waitlistActivities", data: waitlistMap });
    wx.setStorage({ key: "recentActivity", data: updatedBase });

    if (this.data.isCustom) {
      const custom = wx.getStorageSync("customActivities") || [];
      const nextCustom = custom.map(item => (item._id === base._id ? updatedBase : item));
      wx.setStorage({ key: "customActivities", data: nextCustom });
    }

    wx.showToast({
      title: isSigned ? "取消报名占位" : "报名成功占位",
      icon: "none"
    });
  },
  handleToggleWaitlist() {
    const activity = this.data.activity;
    if (!activity || !activity.allowWaitlist || this.data.isSigned) return;

    const waitlistMap = wx.getStorageSync("waitlistActivities") || {};
    const isWaitlisted = this.data.isWaitlisted;
    const base = stripDerived(activity);

    if (isWaitlisted) {
      delete waitlistMap[base._id];
    } else {
      waitlistMap[base._id] = true;
    }

    this.setData({ isWaitlisted: !isWaitlisted });
    wx.setStorage({ key: "waitlistActivities", data: waitlistMap });

    wx.showToast({
      title: isWaitlisted ? "已退出候补" : "已加入候补",
      icon: "none"
    });
  },
  handleToggleAttend() {
    const activity = this.data.activity;
    if (!activity || !this.data.isSigned) {
      wx.showToast({ title: "仅已报名用户可标记到场", icon: "none" });
      return;
    }
    const attendedMap = wx.getStorageSync("attendedActivities") || {};
    const base = stripDerived(activity);
    const nextAttended = !attendedMap[base._id];

    if (nextAttended) {
      attendedMap[base._id] = true;
    } else {
      delete attendedMap[base._id];
    }
    wx.setStorage({ key: "attendedActivities", data: attendedMap });

    const recent = wx.getStorageSync("recentActivity");
    if (recent && recent._id === base._id) {
      wx.setStorage({ key: "recentActivity", data: { ...recent, attended: nextAttended } });
    }

    this.setData({ isAttended: nextAttended });
    wx.showToast({ title: nextAttended ? "已标记到场" : "已取消到场", icon: "none" });
  },
  handleGeneratePoster() {
    if (!this.data.activity) {
      showError("当前活动不存在", "detail.generatePoster");
      return;
    }
    wx.navigateTo({
      url: `/pages/activity/poster?id=${this.data.activity._id}`
    });
  },
  handleExportICS() {
    const activity = this.data.activity;
    if (!activity) return;
    if (!activity.startAt || activity.startAt === "待定") {
      wx.showToast({ title: "开始时间待定，无法导出", icon: "none" });
      return;
    }

    const base = stripDerived(activity);
    const dtStart = toICSDate(base.startAt);
    const dtEnd = base.endAt && base.endAt !== "待定" ? toICSDate(base.endAt) : dtStart;
    const uid = `${base._id}@tapin`;
    const now = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//TapIn//Activity//CN",
      "BEGIN:VEVENT",
      `UID:${uid}`,
      `DTSTAMP:${now}`,
      `DTSTART:${dtStart}`,
      `DTEND:${dtEnd}`,
      `SUMMARY:${base.title}`,
      `LOCATION:${base.venue}`,
      `DESCRIPTION:${base.description}`,
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\n");

    const fs = wx.getFileSystemManager();
    const filePath = `${wx.env.USER_DATA_PATH}/tapin_${base._id}.ics`;

    fs.writeFile({
      filePath,
      data: ics,
      encoding: "utf8",
      success: () => {
        wx.openDocument({
          filePath,
          showMenu: true,
          success: () => wx.showToast({ title: "已导出到日历", icon: "none" }),
          fail: err => showError("打开日历失败", "detail.openDocument", err)
        });
      },
      fail: err => {
        showError("导出失败，请重试", "detail.exportICS", err);
      }
    });
  },
  handleEdit() {
    if (!this.data.isCustom || !this.data.activity) return;
    wx.navigateTo({ url: `/pages/activity/create?id=${this.data.activity._id}` });
  },
  handleDelete() {
    if (!this.data.isCustom || !this.data.activity) return;
    const { activity } = this.data;

    wx.showModal({
      title: "删除确认",
      content: `确定删除「${activity.title}」吗？`,
      confirmText: "删除",
      confirmColor: "#ef4444",
      success: res => {
        if (!res.confirm) return;

        const custom = wx.getStorageSync("customActivities") || [];
        const nextCustom = custom.filter(item => item._id !== activity._id);
        wx.setStorage({ key: "customActivities", data: nextCustom });

        const signedMap = wx.getStorageSync("signedActivities") || {};
        if (signedMap[activity._id]) {
          delete signedMap[activity._id];
          wx.setStorage({ key: "signedActivities", data: signedMap });
        }

        const waitlistMap = wx.getStorageSync("waitlistActivities") || {};
        if (waitlistMap[activity._id]) {
          delete waitlistMap[activity._id];
          wx.setStorage({ key: "waitlistActivities", data: waitlistMap });
        }

        const recent = wx.getStorageSync("recentActivity");
        if (recent && recent._id === activity._id) {
          wx.removeStorage({ key: "recentActivity" });
        }

        wx.showToast({ title: "活动已删除", icon: "none" });
        setTimeout(() => wx.navigateBack({ delta: 1 }), 600);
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
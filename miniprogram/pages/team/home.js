// home.js - 球队主页逻辑
const { getMockTeam, getMockActivities } = require("../../../utils/mock");

const formatDateTime = value => {
  if (!value) return { date: "待定", time: "" };
  const normalized = value.replace("T", " ").trim().replace(/-/g, "/");
  const stamp = Date.parse(normalized);
  if (Number.isNaN(stamp)) return { date: value, time: "" };
  const dt = new Date(stamp);
  const date = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(
    dt.getDate()
  ).padStart(2, "0")}`;
  const time = `${String(dt.getHours()).padStart(2, "0")}:${String(dt.getMinutes()).padStart(
    2,
    "0"
  )}`;
  return { date, time };
};

Page({
  data: {
    teamId: "",
    team: null,
    slogan: "",
    memberCount: 0,
    isMember: false,
    isAdmin: false,
    upcoming: []
  },
  onLoad(options = {}) {
    const teamId = options.teamId || "t1";
    this.setData({ teamId }, () => {
      this.loadTeam();
      this.loadActivities();
    });
  },
  loadTeam() {
    const team = getMockTeam(this.data.teamId) || {};
    this.setData({
      team,
      slogan: team.slogan || "",
      memberCount: team.memberCount || 0,
      isMember: !!team.isMember,
      isAdmin: !!team.isAdmin
    });
    wx.setNavigationBarTitle({ title: team.name || "球队主页" });
  },
  loadActivities() {
    const list = getMockActivities(this.data.teamId) || [];
    const upcoming = list.map(item => {
      const { date, time } = formatDateTime(item.startAt);
      return {
        ...item,
        date,
        time,
        venue: item.venue || "待定",
        quota: item.quota || 0,
        signed: item.signed || 0
      };
    });
    this.setData({ upcoming });
  },
  handleApplyJoin() {
    wx.showToast({ title: "申请加入占位", icon: "none" });
  },
  handleOpenActivity(e) {
    const { id } = e.currentTarget.dataset;
    if (!id) return;
    wx.navigateTo({ url: `/pages/activity/detail?id=${id}` });
  },
  handleGoSettings() {
    wx.navigateTo({ url: `/pages/team/settings/settings?teamId=${this.data.teamId}` });
  },
  onShareAppMessage() {
    const team = this.data.team || {};
    return {
      title: `加入 ${team.name || "球队"}`,
      path: `/pages/team/home/home?teamId=${this.data.teamId}`
    };
  }
});
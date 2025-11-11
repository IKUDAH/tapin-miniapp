// TODO: 接口对接阶段替换为云端数据；getTeam、getMembers 对接云端
const { getMockTeam, getMockMembers } = require("../../../utils/mock");

const formatDate = stamp => {
  if (!stamp) return "未填写";
  const date = new Date(stamp);
  if (Number.isNaN(date.getTime())) return stamp;
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

Page({
  data: {
    teamId: "",
    team: null,
    membersPreview: [],
    isMember: false,
    isAdmin: false,
    joinPolicy: "public",
    myRole: "游客",
    joinButtonText: "",
    memberCount: 0,
    createdAt: "",
    homeCourt: "",
    shortcuts: []
  },
  onLoad(options = {}) {
    const teamId = options.teamId || "t1";
    this.setData({ teamId }, () => {
      this.loadTeam();
      this.loadMembers();
      this.prepareShortcuts();
    });
  },
  onShow() {
    this.prepareShortcuts();
  },
  loadTeam() {
    const team = getMockTeam(this.data.teamId) || {};
    const isMember = !!team.isMember;
    const isAdmin = !!team.isAdmin;
    const joinPolicy = team.joinPolicy || "public";
    const myRole = team.myRoleLabel || team.roleLabel || (isMember ? "队员" : "游客");
    const joinButtonText =
      isMember ? "" : joinPolicy === "public" ? "加入球队" : "申请加入";
    this.setData({
      team,
      isMember,
      isAdmin,
      joinPolicy,
      myRole,
      joinButtonText,
      memberCount: team.memberCount || 0,
      createdAt: formatDate(team.createdAt),
      homeCourt: team.homeCourt || team.venue || "未填写"
    });
    wx.setNavigationBarTitle({ title: team.name || "球队主页" });
    this.prepareShortcuts();
  },
  loadMembers() {
    const members = getMockMembers(this.data.teamId) || [];
    const preview = members.slice(0, 5).map(item => ({
      id: item.id,
      avatar: item.avatar,
      name: item.name,
      roleLabel: item.roleLabel
    }));
    this.setData({ membersPreview: preview });
  },
  prepareShortcuts() {
    const { isAdmin, teamId } = this.data;
    const base = [
      {
        key: "members",
        label: "成员列表",
        icon: "👥",
        url: `/pages/team/members/members?teamId=${teamId}&isAdmin=${isAdmin}`
      },
      {
        key: "rankings",
        label: "球队榜单",
        icon: "📊",
        url: `/pages/team/rankings/rankings?teamId=${teamId}`
      },
      {
        key: "create",
        label: "创建活动",
        icon: "🗓️",
        url: `/pages/activity/create?teamId=${teamId}`
      }
    ];
    if (isAdmin) {
      base.push({
        key: "settings",
        label: "球队设置",
        icon: "⚙️",
        url: `/pages/team/settings/settings?teamId=${teamId}`
      });
    }
    this.setData({ shortcuts: base });
  },
  handleJoin() {
    if (this.data.isMember) return;
    const title =
      this.data.joinPolicy === "public" ? "加入球队占位" : "申请加入占位";
    wx.showToast({ title, icon: "none" });
  },
  handleGoMembers() {
    wx.navigateTo({
      url: `/pages/team/members/members?teamId=${this.data.teamId}&isAdmin=${this.data.isAdmin}`
    });
  },
  handleShortcutTap(e) {
    const { url } = e.currentTarget.dataset;
    if (!url) {
      wx.showToast({ title: "功能暂未开放", icon: "none" });
      return;
    }
    wx.navigateTo({
      url,
      fail: () => wx.showToast({ title: "页面开发中", icon: "none" })
    });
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
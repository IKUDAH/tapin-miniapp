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
    team: {},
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
    wx.showShareMenu({ withShareTicket: true, menus: ["shareAppMessage"] });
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
    const rawTeam = getMockTeam(this.data.teamId) || {};
    const normalizedTeam = {
      ...rawTeam,
      logo: rawTeam.logo || rawTeam.avatar || "",
      slogan: rawTeam.slogan || rawTeam.motto || "",
      city: rawTeam.city || rawTeam.location || "",
      description: rawTeam.description || rawTeam.bio || ""
    };
    const isMember = !!normalizedTeam.isMember;
    const isAdmin = !!normalizedTeam.isAdmin;
    const joinPolicy = normalizedTeam.joinPolicy || "public";
    const memberCount = normalizedTeam.memberCount || normalizedTeam.membersTotal || 0;
    const myRole =
      normalizedTeam.myRoleLabel ||
      normalizedTeam.roleLabel ||
      (isMember ? "队员" : "游客");
    const joinButtonText =
      isMember ? "" : joinPolicy === "public" ? "加入球队" : "申请加入";
    this.setData({
      team: normalizedTeam,
      isMember,
      isAdmin,
      joinPolicy,
      myRole,
      joinButtonText,
      memberCount,
      createdAt: formatDate(normalizedTeam.createdAt),
      homeCourt: normalizedTeam.homeCourt || normalizedTeam.venue || "未填写"
    });
    wx.setNavigationBarTitle({ title: normalizedTeam.name || "球队主页" });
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
  handleEdit() {
    if (!this.data.isAdmin) {
      wx.showToast({ title: "仅队长可编辑", icon: "none" });
      return;
    }
    wx.navigateTo({
      url: `/pages/team/settings/settings?teamId=${this.data.teamId}`
    });
  },
  handleShare() {
    wx.showShareMenu({ withShareTicket: true });
  },
  onShareAppMessage() {
    const { teamId, team, defaultTeamLogo } = this.data;
    return {
      title: team.name ? `加入 ${team.name}` : "加入我的球队",
      path: `/pages/team/home/home?teamId=${teamId}`,
      imageUrl: team.logo || defaultTeamLogo
    };
  }
});
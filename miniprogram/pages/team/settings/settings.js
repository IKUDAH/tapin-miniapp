// pages/team/settings/settings.js
const { getMockTeam, getMockMembers } = require("../../../utils/mock");

Page({
  data: {
    teamId: "",
    form: {
      name: "",
      description: "",
      joinPolicy: "public",
      allowGuestSignup: true,
      homeCourt: ""
    },
    joinPolicyOptions: [
      { value: "public", label: "开放加入" },
      { value: "request", label: "需审批" },
      { value: "invite", label: "仅邀请" }
    ],
    showAdminModal: false,
    adminMembers: []
  },
  onLoad(options = {}) {
    const teamId = options.teamId || "t1";
    this.setData({ teamId }, () => this.loadTeam());
  },
  loadTeam() {
    const team = getMockTeam(this.data.teamId) || {};
    const form = {
      name: team.name || "",
      description: team.description || "",
      joinPolicy: team.joinPolicy || "public",
      allowGuestSignup: team.allowGuestSignup !== false,
      homeCourt: team.homeCourt || team.venue || ""
    };
    this.setData({ form });
    if (form.name) {
      wx.setNavigationBarTitle({ title: `${form.name} 设置` });
    }
  },
  handleInput(e) {
    const { field } = e.currentTarget.dataset;
    if (!field) return;
    this.setData({
      [`form.${field}`]: e.detail.value
    });
  },
  handleJoinPolicyChange(e) {
    this.setData({
      "form.joinPolicy": e.detail.value
    });
  },
  handleToggleAllowGuest(e) {
    this.setData({
      "form.allowGuestSignup": e.detail.value
    });
  },
  handleManageAdmins() {
    const members = getMockMembers(this.data.teamId) || [];
    this.setData({
      showAdminModal: true,
      adminMembers: members
    });
  },
  handleCloseAdminModal() {
    this.setData({ showAdminModal: false });
  },
  handleSave() {
    const name = (this.data.form.name || "").trim();
    if (!name) {
      wx.showToast({ title: "请填写球队名称", icon: "none" });
      return;
    }
    if (name.length > 24) {
      wx.showToast({ title: "队名不超过 24 个字符", icon: "none" });
      return;
    }
    if ((this.data.form.description || "").length > 160) {
      wx.showToast({ title: "简介不超过 160 个字符", icon: "none" });
      return;
    }
    this.setData({ "form.name": name });
    wx.showToast({ title: "已保存占位", icon: "success" });
  },
  noop() {}
});
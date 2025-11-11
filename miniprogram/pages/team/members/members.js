// TODO: 接口对接阶段替换为云端数据
// TODO: listTeamMembers、inviteMember、setAdmin 对接云端
const { getMockMembers } = require("../../../utils/mock");

Page({
  data: {
    teamId: "",
    isAdmin: false,
    isManaging: false,
    searchValue: "",
    members: [],
    filteredMembers: []
  },
  onLoad(options = {}) {
    const teamId = options.teamId || "t1";
    const isAdmin = options.isAdmin === "true";
    this.setData({ teamId, isAdmin }, () => this.loadMembers());
  },
  onShow() {
    if (this.data.members.length) {
      this.filterMembers(this.data.searchValue);
    }
  },
  loadMembers() {
    const list = getMockMembers(this.data.teamId) || [];
    this.setData({ members: list }, () => this.filterMembers(this.data.searchValue));
  },
  handleSearchInput(e) {
    const keyword = (e.detail.value || "").trim();
    this.setData({ searchValue: keyword }, () => this.filterMembers(keyword));
  },
  handleClearSearch() {
    this.setData({ searchValue: "" }, () => this.filterMembers(""));
  },
  filterMembers(keyword) {
    if (!keyword) {
      this.setData({ filteredMembers: this.data.members });
      return;
    }
    const lower = keyword.toLowerCase();
    const filtered = this.data.members.filter(member =>
      (member.name || "").toLowerCase().includes(lower)
    );
    this.setData({ filteredMembers: filtered });
  },
  handleInvite() {
    wx.showToast({ title: "邀请成员占位", icon: "none" });
  },
  handleToggleManage() {
    this.setData({ isManaging: !this.data.isManaging });
  },
  handleMemberAction(e) {
    if (!this.data.isManaging) return;
    const { id } = e.currentTarget.dataset;
    const target = this.data.members.find(member => member.id === id);
    if (!target) return;
    const actions = ["设为队长", "设为副队", "设为数据官", "设为队员", "移出球队"];
    wx.showActionSheet({
      itemList: actions,
      success: res => {
        const action = actions[res.tapIndex];
        wx.showToast({ title: `${action}占位`, icon: "none" });
      }
    });
  }
});
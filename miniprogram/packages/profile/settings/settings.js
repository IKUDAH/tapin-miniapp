// filepath: /Users/ikudah/Documents/TapIn/miniprogram/pages/profile/settings/settings.js
// TODO: 接口对接阶段替换为云端数据；保存时调用后端接口
const DEFAULT_PROFILE = Object.freeze({
  avatar: "https://picsum.photos/seed/self/240",
  name: "Alex Chen",
  tagline: "TapIn 金牌后卫",
  phone: "13800000000",
  email: "alex.chen@example.com",
  bio: "热爱攻防转换的后卫，目标是带队夺冠。",
  notifyUpdate: true,
  team: {
    joined: true,
    name: "TapIn United",
    roleKey: "captain",
    roleLabel: "队长"
  }
});

const DEFAULT_INTERESTS = Object.freeze([
  { value: "league", label: "城市联赛", selected: true },
  { value: "pickup", label: "即兴球局", selected: false },
  { value: "training", label: "技术训练", selected: true },
  { value: "charity", label: "公益赛事", selected: false }
]);

const ROLES = [
  { value: "member", label: "队员" },
  { value: "captain", label: "队长" },
  { value: "manager", label: "管理员" }
];

Page({
  data: {
    profile: { ...DEFAULT_PROFILE },
    roles: ROLES,
    interests: DEFAULT_INTERESTS.map(item => ({ ...item }))
  },

  onLoad() {
    this.resetToDefault();
  },

  resetToDefault() {
    this.setData({
      profile: { ...DEFAULT_PROFILE },
      interests: DEFAULT_INTERESTS.map(item => ({ ...item }))
    });
  },

  handleAvatarChange(e) {
    const { avatarUrl } = e.detail || {};
    if (!avatarUrl) return;
    this.setData({ "profile.avatar": avatarUrl });
  },

  handleInput(e) {
    const { field } = e.currentTarget.dataset;
    if (!field) return;
    this.setData({ [`profile.${field}`]: e.detail.value });
  },

  handleRoleChange(e) {
    const { value } = e.detail || {};
    this.setData({ "profile.role": value });
  },

  handleInterestTap(e) {
    const { value } = e.currentTarget.dataset;
    if (!value) return;
    this.setData({
      interests: this.data.interests.map(item =>
        item.value === value ? { ...item, selected: !item.selected } : item
      )
    });
  },

  handleNotifyChange(e) {
    this.setData({ "profile.notifyUpdate": !!e.detail.value });
  },

  handleSave() {
    wx.showToast({ title: "已保存设置", icon: "success" });
  },

  handleReset() {
    wx.showModal({
      title: "恢复默认",
      content: "确定恢复到最近一次保存的资料吗？",
      success: res => {
        if (res.confirm) {
          this.resetToDefault();
          wx.showToast({ title: "已恢复", icon: "none" });
        }
      }
    });
  },

  handleJoinTeam() {
    wx.showToast({ title: "跳转到球队搜索（占位）", icon: "none" });
  },

  handleManageTeam() {
    wx.navigateTo({
      url: "/pages/team/settings/settings",
      fail: () => wx.showToast({ title: "球队设置暂不可用", icon: "none" })
    });
  }
});
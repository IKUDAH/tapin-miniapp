// TODO: 接口对接阶段替换为云端数据；getProfileSummary、getMyActivities 对接云端
Page({
  data: {
    profile: {
      name: "穿球鞋的街娃",
      avatar: "https://picsum.photos/seed/self/200",
      tagline: "TapIn 金牌后卫",
      membership: "TapIn United · 队长"
    },
    stats: [
      { id: "signed", label: "已报名", value: 12 },
      { id: "attended", label: "出勤场次", value: 9 },
      { id: "winRate", label: "出场率", value: "68%" }
    ],
    quickActions: [
      { id: "mySignups", label: "我的报名", icon: "📝" },
      { id: "attendance", label: "出勤记录", icon: "📊" },
      { id: "favorites", label: "收藏活动", icon: "⭐" },
      { id: "settings", label: "个人设置", icon: "⚙️" }
    ],
    tools: [
      { id: "teamManage", label: "球队管理", desc: "查看并管理我加入的球队" },
      { id: "share", label: "分享 TapIn", desc: "邀请好友一起参与活动" }
    ]
  },

  handleProfileCardTap() {
    this.openSettings();
  },

  handleQuickAction(e) {
    const { id } = e.currentTarget.dataset;
    if (id === "mySignups") {
      wx.navigateTo({
        url: "/packages/profile/me/stats?mode=signups",
        fail: () => wx.showToast({ title: "页面暂不可用", icon: "none" })
      });
      return;
    }
    if (id === "attendance") {
      wx.navigateTo({
        url: "/packages/profile/me/stats?mode=attendance",
        fail: () => wx.showToast({ title: "页面暂不可用", icon: "none" })
      });
      return;
    }
    if (id === "settings") {
      this.openSettings();
      return;
    }
    wx.showToast({ title: `${id} 占位`, icon: "none" });
  },

  handleToolTap(e) {
    const { id } = e.currentTarget.dataset;
    wx.showToast({ title: `${id} 功能占位`, icon: "none" });
  },

  openSettings() {
    wx.navigateTo({
      url: "/packages/profile/settings/settings",
      fail: () => wx.showToast({ title: "设置暂不可用", icon: "none" })
    });
  }
});
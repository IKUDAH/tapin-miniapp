Page({
  data: {
    form: {
      title: "",
      startAt: "",
      endAt: "",
      venue: "",
      quota: "",
      fee: "",
      allowWaitlist: false,
      description: ""
    },
    editingId: "",
    editingOriginal: null
  },
  onLoad(options) {
    const { id = "" } = options;
    if (id) {
      const custom = wx.getStorageSync("customActivities") || [];
      const target = custom.find(item => item._id === id);
      if (!target) {
        wx.showToast({ title: "活动不存在", icon: "none" });
        setTimeout(() => wx.navigateBack({ delta: 1 }), 600);
        return;
      }
      this.setData({
        editingId: id,
        editingOriginal: target,
        form: {
          title: target.title === "未命名活动" ? "" : target.title,
          startAt: target.startAt === "待定" ? "" : target.startAt,
          endAt: target.endAt === "待定" ? "" : target.endAt,
          venue: target.venue === "待定" ? "" : target.venue,
          quota: target.quota ? String(target.quota) : "",
          fee: target.fee === "免费" ? "" : target.fee,
          allowWaitlist: !!target.allowWaitlist,
          description: target.description === "暂无说明" ? "" : target.description
        }
      });
      wx.setNavigationBarTitle({ title: "编辑活动" });
    } else {
      wx.setNavigationBarTitle({ title: "创建活动" });
    }
  },
  handleInput(e) {
    const { field } = e.currentTarget.dataset;
    this.setData({ [`form.${field}`]: e.detail.value });
  },
  handleToggleWaitlist(e) {
    this.setData({ "form.allowWaitlist": e.detail.value });
  },
  handleSubmit() {
    const { form, editingId, editingOriginal } = this.data;
    const base = editingOriginal || {};
    const payload = {
      _id: editingId || `n${Date.now()}`,
      title: form.title || "未命名活动",
      startAt: form.startAt || "待定",
      endAt: form.endAt || "待定",
      venue: form.venue || "待定",
      quota: Number(form.quota) || 0,
      signed: editingOriginal ? editingOriginal.signed : 0,
      fee: form.fee || "免费",
      allowWaitlist: form.allowWaitlist,
      description: form.description || "暂无说明",
      host: base.host || "TapIn FC",
      status: base.status || "open"
    };

    const customActivities = wx.getStorageSync("customActivities") || [];
    if (editingId) {
      const nextCustom = customActivities.map(item => (item._id === editingId ? payload : item));
      wx.setStorage({ key: "customActivities", data: nextCustom });
    } else {
      customActivities.unshift(payload);
      wx.setStorage({ key: "customActivities", data: customActivities });
    }

    wx.setStorage({ key: "recentActivity", data: payload });

    wx.showToast({ title: editingId ? "已保存修改" : "创建活动占位", icon: "none" });
    setTimeout(() => wx.navigateBack({ delta: 1 }), 600);
  }
});
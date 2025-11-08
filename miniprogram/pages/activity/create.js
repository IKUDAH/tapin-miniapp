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
    const { form } = this.data;
    const newActivity = {
      _id: `n${Date.now()}`,
      title: form.title || "未命名活动",
      startAt: form.startAt || "待定",
      endAt: form.endAt || "待定",
      venue: form.venue || "待定",
      quota: Number(form.quota) || 0,
      signed: 0,
      fee: form.fee || "免费",
      allowWaitlist: form.allowWaitlist,
      description: form.description || "暂无说明",
      host: "TapIn FC",
      status: "open"
    };

    const customActivities = wx.getStorageSync("customActivities") || [];
    customActivities.unshift(newActivity);
    wx.setStorage({ key: "customActivities", data: customActivities });

    wx.setStorage({
      key: "recentActivity",
      data: newActivity
    });

    wx.showToast({ title: "创建活动占位", icon: "none" });
    setTimeout(() => wx.navigateBack({ delta: 1 }), 600);
  }
});
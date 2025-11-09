const splitDateTime = val => {
  if (!val) return ["", ""];
  const [date, time = ""] = val.split(" ");
  return [date, time];
};

const combineDateTime = (date, time) => {
  if (!date) return "";
  return `${date} ${time || "00:00"}`;
};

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
    editingOriginal: null,
    startDate: "",
    startTime: "",
    endDate: "",
    endTime: ""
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
      const [startDate, startTime] = splitDateTime(form.startAt);
      const [endDate, endTime] = splitDateTime(form.endAt);
      this.setData({
        form,
        startDate,
        startTime,
        endDate,
        endTime
      });
      wx.setNavigationBarTitle({ title: "编辑活动" });
    } else {
      wx.setNavigationBarTitle({ title: "创建活动" });
    }
  },
  handleInput(e) {
    const { field } = e.currentTarget.dataset;
    const value = e.detail.value;
    if (field === "quota") {
      this.setData({
        [`form.${field}`]: value,
        "form.allowWaitlist": value ? this.data.form.allowWaitlist : false
      });
    } else {
      this.setData({ [`form.${field}`]: value });
    }
  },
  handleToggleWaitlist(e) {
    this.setData({ "form.allowWaitlist": e.detail.value });
  },
  validateForm() {
    const { form } = this.data;
    if (!form.title.trim()) return "请填写活动标题";
    if (!form.startAt.trim()) return "请选择开始时间";
    if (!form.endAt.trim()) return "请选择结束时间";
    if (Date.parse(form.startAt.replace(/-/g, "/")) > Date.parse(form.endAt.replace(/-/g, "/"))) {
      return "结束时间需晚于开始时间";
    }
    if (form.quota) {
      const quotaNum = Number(form.quota);
      if (Number.isNaN(quotaNum)) return "名额需为数字";
      if (quotaNum <= 0) return "名额需为正数";
    }
    return "";
  },
  handleSubmit() {
    const error = this.validateForm();
    if (error) {
      wx.showToast({ title: error, icon: "none" });
      return;
    }

    const { form, editingId, editingOriginal } = this.data;
    const confirmContent = form.description.trim()
      ? "确认保存该活动？"
      : "活动描述为空，将使用默认文案「暂无说明」。确认保存？";

    wx.showModal({
      title: "确认保存",
      content: confirmContent,
      confirmText: editingId ? "保存" : "创建",
      success: res => {
        if (!res.confirm) return;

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
          description: form.description.trim() || "暂无说明",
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
  },
  handleDateChange(e) {
    const { type } = e.currentTarget.dataset;
    const value = e.detail.value;
    if (type === "start") {
      this.setData(
        { startDate: value, "form.startAt": combineDateTime(value, this.data.startTime) }
      );
    } else {
      this.setData(
        { endDate: value, "form.endAt": combineDateTime(value, this.data.endTime) }
      );
    }
  },
  handleTimeChange(e) {
    const { type } = e.currentTarget.dataset;
    const value = e.detail.value;
    if (type === "start") {
      this.setData(
        { startTime: value, "form.startAt": combineDateTime(this.data.startDate, value) }
      );
    } else {
      this.setData(
        { endTime: value, "form.endAt": combineDateTime(this.data.endDate, value) }
      );
    }
  }
});
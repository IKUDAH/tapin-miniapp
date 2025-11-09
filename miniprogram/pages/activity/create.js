const DEFAULT_DURATION_INDEX = 2;
const durationOptions = [
  { label: "1 小时", value: 1 },
  { label: "1.5 小时", value: 1.5 },
  { label: "2 小时", value: 2 },
  { label: "3 小时", value: 3 },
  { label: "4 小时", value: 4 },
  { label: "6 小时", value: 6 },
  { label: "8 小时", value: 8 },
  { label: "10 小时", value: 10 },
  { label: "12 小时", value: 12 }
];

const splitDateTime = val => {
  if (!val) return ["", ""];
  const [date, time = ""] = val.split(" ");
  return [date, time];
};

const formatNumber = num => String(num).padStart(2, "0");

const formatDate = date => {
  const y = date.getFullYear();
  const m = formatNumber(date.getMonth() + 1);
  const d = formatNumber(date.getDate());
  return `${y}-${m}-${d}`;
};

const formatTime = date => {
  const h = formatNumber(date.getHours());
  const m = formatNumber(date.getMinutes());
  return `${h}:${m}`;
};

const toTimestamp = (date, time) => {
  if (!date || !time) return null;
  const stamp = Date.parse(`${date} ${time}`.replace(/-/g, "/"));
  return Number.isNaN(stamp) ? null : stamp;
};

const getWeekdayText = dateStr => {
  if (!dateStr) return "";
  const date = new Date(dateStr.replace(/-/g, "/"));
  if (Number.isNaN(date.getTime())) return "";
  const map = ["日", "一", "二", "三", "四", "五", "六"];
  return `星期${map[date.getDay()]}`;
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
    startDate: "",
    startTime: "",
    endDate: "",
    endTime: "",
    startWeekday: "",
    endWeekday: "",
    autoEndText: "",
    autoEndWeekday: "",
    customEndEnabled: false,
    durationOptions,
    durationIndex: DEFAULT_DURATION_INDEX,
    today: formatDate(new Date())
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
    const [startDate, startTime] = splitDateTime(this.data.form.startAt);
    let customEndEnabled = false;
    let durationIndex = DEFAULT_DURATION_INDEX;
    let autoEndText = "";
    let endDate = "";
    let endTime = "";

    if (this.data.form.startAt) {
      this.setData({ startDate, startTime });
      if (this.data.form.endAt) {
        const startStamp = toTimestamp(startDate, startTime);
        const [endDateRaw, endTimeRaw] = splitDateTime(this.data.form.endAt);
        const endStamp = toTimestamp(endDateRaw, endTimeRaw);
        if (startStamp && endStamp) {
          const diffHours = (endStamp - startStamp) / (60 * 60 * 1000);
          const durationIdx = durationOptions.findIndex(
            item =>
              Math.abs(item.value - diffHours) < 0.01 &&
              endDateRaw === startDate
          );
          if (durationIdx >= 0) {
            durationIndex = durationIdx;
            autoEndText = `${endDateRaw} ${endTimeRaw}`;
          } else {
            customEndEnabled = true;
            endDate = endDateRaw;
            endTime = endTimeRaw;
          }
        }
      }
    }

    this.setData(
      {
        form,
        startDate,
        startTime,
        customEndEnabled,
        durationIndex,
        endDate,
        endTime,
        autoEndText,
        startWeekday: getWeekdayText(startDate),
        endWeekday: getWeekdayText(endDate),
        autoEndWeekday: autoEndText ? getWeekdayText(autoEndText.split(" ")[0]) : ""
      },
      () => {
        if (form.startAt && !customEndEnabled) {
          this.computeAutoEnd();
        }
      }
    );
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
  handleStartDateChange(e) {
    const value = e.detail.value;
    const stamp = toTimestamp(value, this.data.startTime);
    if (stamp && stamp < Date.now()) {
      wx.showToast({ title: "开始时间需晚于当前", icon: "none" });
      return;
    }
    this.setData({ startDate: value, startWeekday: getWeekdayText(value) }, () => this.updateStartAt());
  },
  handleStartTimeChange(e) {
    if (!this.data.startDate) {
      wx.showToast({ title: "请先选择开始日期", icon: "none" });
      return;
    }
    const value = e.detail.value;
    const stamp = toTimestamp(this.data.startDate, value);
    if (stamp && stamp < Date.now()) {
      wx.showToast({ title: "开始时间需晚于当前", icon: "none" });
      return;
    }
    this.setData({ startTime: value }, () => this.updateStartAt());
  },
  handleDurationChange(e) {
    const index = Number(e.detail.value || 0);
    this.setData({ durationIndex: index }, () => {
      if (!this.data.customEndEnabled) this.computeAutoEnd();
    });
  },
  handleToggleCustomEnd(e) {
    const enabled = !!e.detail.value;
    if (enabled) {
      const fallback = this.computeAutoEnd(true);
      this.setData({
        customEndEnabled: true,
        endDate: fallback ? fallback.date : this.data.startDate,
        endTime: fallback ? fallback.time : this.data.startTime,
        endWeekday: fallback ? getWeekdayText(fallback.date) : getWeekdayText(this.data.startDate),
        autoEndText: "",
        autoEndWeekday: ""
      });
    } else {
      this.setData({ customEndEnabled: false, endWeekday: "" }, () => this.computeAutoEnd());
    }
  },
  handleEndDateChange(e) {
    const value = e.detail.value;
    const stamp = toTimestamp(value, this.data.endTime);
    if (stamp && stamp < Date.now()) {
      wx.showToast({ title: "结束时间需晚于当前", icon: "none" });
      return;
    }
    if (stamp && this.data.form.startAt) {
      const startStamp = toTimestamp(this.data.startDate, this.data.startTime);
      if (startStamp && stamp < startStamp) {
        wx.showToast({ title: "结束时间需晚于开始", icon: "none" });
        return;
      }
    }
    this.setData({
      endDate: value,
      endWeekday: getWeekdayText(value),
      "form.endAt": this.data.endTime ? `${value} ${this.data.endTime}` : this.data.form.endAt
    });
  },
  handleEndTimeChange(e) {
    if (!this.data.endDate) {
      wx.showToast({ title: "请先选择结束日期", icon: "none" });
      return;
    }
    const value = e.detail.value;
    const stamp = toTimestamp(this.data.endDate, value);
    if (stamp && stamp < Date.now()) {
      wx.showToast({ title: "结束时间需晚于当前", icon: "none" });
      return;
    }
    if (stamp && this.data.form.startAt) {
      const startStamp = toTimestamp(this.data.startDate, this.data.startTime);
      if (startStamp && stamp < startStamp) {
        wx.showToast({ title: "结束时间需晚于开始时间", icon: "none" });
        return;
      }
    }
    this.setData({
      endTime: value,
      "form.endAt": `${this.data.endDate} ${value}`
    });
  },
  updateStartAt() {
    const { startDate, startTime } = this.data;
    const stamp = toTimestamp(startDate, startTime);
    if (!stamp) return;
    this.setData({ "form.startAt": `${startDate} ${startTime}` });
    if (this.data.customEndEnabled) {
      const endStamp = toTimestamp(this.data.endDate, this.data.endTime);
      if (!endStamp || endStamp <= stamp) {
        const fallback = this.computeAutoEnd(true);
        this.setData({
          endDate: fallback.date,
          endTime: fallback.time,
          "form.endAt": `${fallback.date} ${fallback.time}`
        });
      }
    } else {
      this.computeAutoEnd();
    }
  },
  computeAutoEnd(returnOnly = false) {
    const stamp = toTimestamp(this.data.startDate, this.data.startTime);
    if (!stamp) return null;
    const hours = this.data.durationOptions[this.data.durationIndex].value;
    const endStamp = stamp + hours * 60 * 60 * 1000;
    const endDateObj = new Date(endStamp);
    const date = formatDate(endDateObj);
    const time = formatTime(endDateObj);
    const weekday = getWeekdayText(date);
    if (returnOnly) return { date, time };
    this.setData({
      autoEndText: `${date} ${time}`,
      autoEndWeekday: weekday,
      "form.endAt": `${date} ${time}`
    });
    return { date, time };
  },
  ensureEndAfterStart(startStamp) {
    if (!startStamp) return;
    const endStamp = toTimestamp(this.data.form.endAt);
    if (endStamp && endStamp < startStamp) {
      this.setData({
        endDate: this.data.startDate,
        endTime: this.data.startTime,
        "form.endAt": this.data.form.startAt
      });
      wx.showToast({ title: "结束时间已同步到开始时间", icon: "none" });
    }
  },
  validateEndStamp(stamp, previous) {
    if (!stamp) return true;
    const startStamp = toTimestamp(this.data.form.startAt);
    if (startStamp && stamp < startStamp) {
      wx.showToast({ title: "结束时间需晚于开始时间", icon: "none" });
      if (typeof previous === "string") {
        this.setData({ endTime: previous });
      } else {
        this.setData({ endDate: previous });
      }
      return false;
    }
    if (stamp < Date.now()) {
      wx.showToast({ title: "结束时间需大于当前时间", icon: "none" });
      if (typeof previous === "string") {
        this.setData({ endTime: previous });
      } else {
        this.setData({ endDate: previous });
      }
      return false;
    }
    return true;
  }
});
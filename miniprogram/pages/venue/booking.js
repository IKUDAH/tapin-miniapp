const { getVenueById } = require("../../utils/venue");

const SLOT_TEMPLATE = [
  { id: "morning", label: "09:00 - 11:00" },
  { id: "noon", label: "11:00 - 13:00" },
  { id: "afternoon", label: "15:00 - 17:00" },
  { id: "night", label: "19:00 - 21:00" }
];

Page({
  data: {
    venue: null,
    dateIndex: 0,
    dates: [],
    slots: SLOT_TEMPLATE.map(item => ({ ...item, available: true })),
    selectedSlot: ""
  },

  onLoad(options = {}) {
    const venue = getVenueById(options.id);
    if (!venue) {
      wx.showToast({ title: "球场不存在", icon: "none" });
      setTimeout(() => wx.navigateBack({ delta: 1 }), 1200);
      return;
    }
    this.setData({ venue, dates: this.buildDates() });
  },

  buildDates() {
    const now = Date.now();
    return Array.from({ length: 5 }).map((_, idx) => {
      const date = new Date(now + idx * 24 * 60 * 60 * 1000);
      const y = date.getFullYear();
      const m = String(date.getMonth() + 1).padStart(2, "0");
      const d = String(date.getDate()).padStart(2, "0");
      return { label: `${m}/${d}`, value: `${y}-${m}-${d}` };
    });
  },

  handleDateChange(e) {
    const idx = Number(e.detail.value || 0);
    this.setData({ dateIndex: idx, selectedSlot: "" });
  },

  handleSelectSlot(e) {
    const { id } = e.currentTarget.dataset;
    if (!id) return;
    this.setData({ selectedSlot: id });
  },

  handleSubmit() {
    if (!this.data.selectedSlot) {
      wx.showToast({ title: "请选择时段", icon: "none" });
      return;
    }
    wx.showToast({ title: "预约提交成功", icon: "success" });
  }
});
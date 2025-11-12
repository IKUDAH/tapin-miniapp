const { getVenueById } = require("../../utils/venue");

Page({
  data: {
    venue: null
  },

  onLoad(options = {}) {
    const venue = getVenueById(options.id);
    if (!venue) {
      wx.showToast({ title: "场馆不存在", icon: "none" });
      setTimeout(() => wx.navigateBack({ delta: 1 }), 1200);
      return;
    }
    this.setData({ venue });
  },

  handleGoBooking() {
    const { venue } = this.data;
    if (!venue) return;
    wx.navigateTo({ url: `/pages/venue/booking?id=${venue.id}` });
  }
});
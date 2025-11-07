// pages/activity/create.js
Page({
  data: {
    title: '',
    startAt: '',
    endAt: '',
    venueId: '',
    capacity: 0,
    fee: {
      type: 'free',
      amount: 0
    },
    deadline: '',
    remark: '',
    allowGuest: true,
    waitlistEnabled: false,
    lineupMode: 'off',
    numberingEnabled: false
  },

  onTitleChange(event) {
    this.setData({
      title: event.detail.value
    });
  },

  onStartAtChange(event) {
    this.setData({
      startAt: event.detail.value
    });
  },

  onEndAtChange(event) {
    this.setData({
      endAt: event.detail.value
    });
  },

  onVenueIdChange(event) {
    this.setData({
      venueId: event.detail.value
    });
  },

  onCapacityChange(event) {
    this.setData({
      capacity: parseInt(event.detail.value, 10)
    });
  },

  onFeeTypeChange(event) {
    this.setData({
      'fee.type': event.detail.value
    });
  },

  onFeeAmountChange(event) {
    this.setData({
      'fee.amount': parseFloat(event.detail.value)
    });
  },

  onDeadlineChange(event) {
    this.setData({
      deadline: event.detail.value
    });
  },

  onRemarkChange(event) {
    this.setData({
      remark: event.detail.value
    });
  },

  onAllowGuestChange(event) {
    this.setData({
      allowGuest: event.detail.value
    });
  },

  onWaitlistEnabledChange(event) {
    this.setData({
      waitlistEnabled: event.detail.value
    });
  },

  onLineupModeChange(event) {
    this.setData({
      lineupMode: event.detail.value
    });
  },

  onNumberingEnabledChange(event) {
    this.setData({
      numberingEnabled: event.detail.value
    });
  },

  createActivity() {
    // Validate input data
    if (!this.data.title || !this.data.startAt || !this.data.endAt) {
      wx.showToast({
        title: '请填写所有必填项',
        icon: 'none'
      });
      return;
    }

    // Call cloud function to create activity
    wx.cloud.callFunction({
      name: 'createActivity',
      data: {
        title: this.data.title,
        startAt: this.data.startAt,
        endAt: this.data.endAt,
        venueId: this.data.venueId,
        capacity: this.data.capacity,
        fee: this.data.fee,
        deadline: this.data.deadline,
        remark: this.data.remark,
        allowGuest: this.data.allowGuest,
        waitlistEnabled: this.data.waitlistEnabled,
        lineupMode: this.data.lineupMode,
        numberingEnabled: this.data.numberingEnabled
      },
      success: res => {
        wx.showToast({
          title: '活动创建成功',
          icon: 'success'
        });
        wx.navigateBack();
      },
      fail: err => {
        wx.showToast({
          title: '活动创建失败',
          icon: 'none'
        });
        console.error(err);
      }
    });
  }
});
// 管理活动页面的逻辑
Page({
  data: {
    activities: [], // 活动列表
    loading: true, // 加载状态
  },

  onLoad: function() {
    this.fetchActivities(); // 页面加载时获取活动列表
  },

  fetchActivities: function() {
    const that = this;
    wx.cloud.callFunction({
      name: 'listActivities',
      success: function(res) {
        that.setData({
          activities: res.result.data,
          loading: false,
        });
      },
      fail: function(err) {
        console.error('获取活动列表失败:', err);
        that.setData({ loading: false });
      }
    });
  },

  navigateToDetail: function(event) {
    const activityId = event.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/activity/detail?id=${activityId}`,
    });
  },

  createActivity: function() {
    wx.navigateTo({
      url: '/pages/activity/create',
    });
  },

  onPullDownRefresh: function() {
    this.fetchActivities(); // 下拉刷新时重新获取活动列表
    wx.stopPullDownRefresh();
  },
});
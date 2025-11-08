const { activities: activitySeeds } = require("../../utils/activity");

const getSignedMap = () => wx.getStorageSync("signedActivities") || {};
const getCustomActivities = () => wx.getStorageSync("customActivities") || [];

Page({
  data: {
    searchTerm: "",
    allActivities: [],
    activities: []
  },
  onLoad() {
    this.refreshActivities();
  },
  onShow() {
    this.refreshActivities();
  },
  handleSearchInput(e) {
    const value = e.detail.value.trim();
    this.setData({ searchTerm: value }, this.applyFilter);
  },
  handleClearSearch() {
    this.setData({ searchTerm: "" }, this.applyFilter);
  },
  handleOpen(e) {
    const { id } = e.currentTarget.dataset;
    const activity = this.data.activities.find(item => item._id === id);
    if (activity) {
      wx.setStorage({ key: "recentActivity", data: { ...activity } });
    }
    wx.navigateTo({ url: `/pages/activity/detail?id=${id}` });
  },
  onPullDownRefresh() {
    this.refreshActivities(true);
    wx.stopPullDownRefresh();
    wx.showToast({ title: "列表已更新", icon: "success", duration: 600 });
  },
  refreshActivities(isRefresh = false) {
    const signedMap = getSignedMap();
    const custom = getCustomActivities();
    const seeds = isRefresh
      ? activitySeeds.map((item, index) => ({
          ...item,
          signed: Math.min(item.quota, item.signed + (index % 2 === 0 ? 1 : 0))
        }))
      : activitySeeds;

    const merged = [...custom, ...seeds].map(item => ({
      ...item,
      isSigned: !!signedMap[item._id]
    }));

    this.setData({ allActivities: merged }, this.applyFilter);
  },
  applyFilter() {
    const { searchTerm, allActivities } = this.data;
    if (!searchTerm) {
      this.setData({ activities: allActivities });
      return;
    }
    const keyword = searchTerm.toLowerCase();
    const filtered = allActivities.filter(item => item.title.toLowerCase().includes(keyword));
    this.setData({ activities: filtered });
  }
});
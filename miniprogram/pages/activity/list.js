const { activities: activitySeeds } = require("../../utils/activity");

const getSignedMap = () => wx.getStorageSync("signedActivities") || {};
const getWaitlistMap = () => wx.getStorageSync("waitlistActivities") || {};
const getAttendedMap = () => wx.getStorageSync("attendedActivities") || {};
const getCustomActivities = () => {
  const data = wx.getStorageSync("customActivities");
  return Array.isArray(data) ? data : [];
};

const parseStart = val => {
  if (!val || val === "待定") return Infinity;
  const t = Date.parse(val.replace(/-/g, "/"));
  return Number.isNaN(t) ? Infinity : t;
};

const isStartingSoon = stamp => {
  if (stamp === Infinity) return false;
  const now = Date.now();
  return stamp >= now && stamp - now <= 24 * 60 * 60 * 1000;
};

const FILTER_STORAGE_KEY = "activityListFilter";

Page({
  data: {
    searchTerm: "",
    filter: "all",
    allActivities: [],
    activities: [],
    loading: false,
    summary: {
      total: 0,
      signed: 0,
      waitlist: 0
    }
  },
  onLoad() {
    const saved = wx.getStorageSync(FILTER_STORAGE_KEY) || {};
    this.setData({
      searchTerm: saved.searchTerm || "",
      filter: saved.filter || "all"
    });
    this.refreshActivities();
  },
  onShow() {
    this.refreshActivities();
  },
  handleSearchInput(e) {
    const value = e.detail.value.trim();
    this.setData({ searchTerm: value }, () => {
      this.persistFilter();
      this.applyFilter();
    });
  },
  handleClearSearch() {
    this.setData({ searchTerm: "" }, () => {
      this.persistFilter();
      this.applyFilter();
    });
  },
  handleFilterChange(e) {
    const { value } = e.currentTarget.dataset;
    if (value === this.data.filter) return;
    this.setData({ filter: value }, () => {
      this.persistFilter();
      this.applyFilter();
    });
  },
  handleResetFilters() {
    this.setData({ searchTerm: "", filter: "all" }, () => {
      this.persistFilter();
      this.applyFilter();
    });
  },
  persistFilter() {
    wx.setStorageSync(FILTER_STORAGE_KEY, {
      searchTerm: this.data.searchTerm,
      filter: this.data.filter
    });
  },
  onPullDownRefresh() {
    this.refreshActivities(true);
  },
  refreshActivities(isRefresh = false) {
    if (this.data.loading) return;
    this.setData({ loading: true });

    const done = () => {
      this.setData({ loading: false });
      if (isRefresh) {
        wx.stopPullDownRefresh();
        wx.showToast({ title: "列表已更新", icon: "success", duration: 600 });
      }
    };

    const signedMap = getSignedMap();
    const waitlistMap = getWaitlistMap();
    const attendedMap = getAttendedMap();
    const custom = getCustomActivities();
    const seeds = isRefresh
      ? activitySeeds.map((item, index) => ({
          ...item,
          signed: Math.min(item.quota, item.signed + (index % 2 === 0 ? 1 : 0))
        }))
      : activitySeeds;

    const merged = [
      ...custom.map(item => ({ ...item, isCustom: true })),
      ...seeds.map(item => ({ ...item, isCustom: false }))
    ]
      .map(item => {
        const startStamp = parseStart(item.startAt);
        return {
          ...item,
          isSigned: !!signedMap[item._id],
          isWaitlisted: !!waitlistMap[item._id],
          isAttended: !!attendedMap[item._id],
          isStartingSoon: isStartingSoon(startStamp),
          _startStamp: startStamp
        };
      })
      .sort((a, b) => a._startStamp - b._startStamp);

    this.setData({ allActivities: merged }, () => {
      this.applyFilter();
      done();
    });
  },
  applyFilter() {
    const now = Date.now();
    const { searchTerm, filter, allActivities } = this.data;

    const upcoming = allActivities.filter(item => item._startStamp >= now || item._startStamp === Infinity);
    const keyword = searchTerm.toLowerCase();
    const statusFiltered = upcoming.filter(item => {
      if (filter === "signed") return item.isSigned;
      if (filter === "waitlist") return item.isWaitlisted && !item.isSigned;
      return true;
    });
    const list = searchTerm
      ? statusFiltered.filter(item => item.title.toLowerCase().includes(keyword))
      : statusFiltered;

    const summary = {
      total: statusFiltered.length,
      signed: statusFiltered.filter(item => item.isSigned).length,
      waitlist: statusFiltered.filter(item => item.isWaitlisted && !item.isSigned).length
    };

    this.setData({
      activities: list.map(({ _startStamp, ...rest }) => rest),
      summary
    });
  },
  handleOpen(e) {
    const { id } = e.currentTarget.dataset;
    const activity = this.data.activities.find(item => item._id === id);
    if (activity) {
      wx.setStorage({ key: "recentActivity", data: { ...activity } });
    }
    wx.navigateTo({ url: `/pages/activity/detail?id=${id}` });
  }
});
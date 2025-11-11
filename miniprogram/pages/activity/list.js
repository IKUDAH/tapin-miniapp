const { activities: activitySeeds } = require("../../utils/activity");
const { showError } = require("../../utils/feedback");

const getSignedMap = () => wx.getStorageSync("signedActivities") || {};
const getWaitlistMap = () => wx.getStorageSync("waitlistActivities") || {};
const getAttendedMap = () => wx.getStorageSync("attendedActivities") || {};
const getCustomActivities = () => {
  const data = wx.getStorageSync("customActivities");
  return Array.isArray(data) ? data : [];
};
const getUserTeams = () => {
  const data = wx.getStorageSync("myTeams");
  if (!Array.isArray(data)) return [];
  return data.map(item => item.id);
};

const parseStart = val => {
  if (!val || val === "待定") return Infinity;
  const normalized = val.replace("T", " ").trim();
  let stamp = Date.parse(normalized.replace(/-/g, "/"));
  if (Number.isNaN(stamp)) {
    const [datePart, timePart = "00:00"] = normalized.split(" ");
    const [year, month, day] = datePart.split(/[-/]/).map(Number);
    if (!year || !month || !day) return Infinity;
    const [hour = 0, minute = 0] = timePart.split(":").map(Number);
    stamp = new Date(year, month - 1, day, hour, minute, 0, 0).getTime();
  }
  return Number.isNaN(stamp) ? Infinity : stamp;
};

const isStartingSoon = stamp => {
  if (stamp === Infinity) return false;
  const now = Date.now();
  return stamp >= now && stamp - now <= 24 * 60 * 60 * 1000;
};

const FILTER_STORAGE_KEY = "activityListFilter";
const WEEK_RANGE = 7 * 24 * 60 * 60 * 1000;
const MONTH_RANGE = 30 * 24 * 60 * 60 * 1000;

const formatDateKey = stamp => {
  const date = new Date(stamp);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

Page({
  data: {
    searchTerm: "",
    filter: "all",
    dateFilter: "all",
    specificDate: "",
    viewMode: "list",
    allActivities: [],
    activities: [],
    loading: false,
    showSkeleton: true,
    summary: { total: 0, signed: 0, waitlist: 0 }
  },
  onLoad() {
    const saved = wx.getStorageSync(FILTER_STORAGE_KEY) || {};
    this.setData({
      searchTerm: saved.searchTerm || "",
      filter: saved.filter || "all",
      dateFilter: saved.dateFilter || "all",
      viewMode: saved.viewMode || "list"
    });
    this.refreshActivities();
  },
  onShow() {
    const selectedDate = wx.getStorageSync("calendarSelectedDate");
    if (selectedDate) {
      wx.removeStorage({ key: "calendarSelectedDate" });
      this.setData(
        {
          specificDate: selectedDate,
          dateFilter: "all",
          filter: "all"
        },
        () => {
          this.persistFilter();
          this.applyFilter();
        }
      );
    }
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
  handleDateFilterChange(e) {
    const { value } = e.currentTarget.dataset;
    if (value === this.data.dateFilter) return;
    this.setData({ dateFilter: value }, () => {
      this.persistFilter();
      this.applyFilter();
    });
  },
  handleResetFilters() {
    this.setData({ searchTerm: "", filter: "all", dateFilter: "all", specificDate: "" }, () => {
      this.persistFilter();
      this.applyFilter();
    });
  },
  handleSwitchView() {
    if (this.data.viewMode === "list") {
      wx.navigateTo({ url: "/pages/activity/calendar" });
    } else {
      this.setData({ viewMode: "list" });
    }
  },
  handleClearSpecificDate() {
    if (!this.data.specificDate) return;
    this.setData({ specificDate: "" }, () => this.applyFilter());
  },
  persistFilter() {
    wx.setStorageSync(FILTER_STORAGE_KEY, {
      searchTerm: this.data.searchTerm,
      filter: this.data.filter,
      dateFilter: this.data.dateFilter,
      viewMode: this.data.viewMode
    });
  },
  onPullDownRefresh() {
    this.refreshActivities(true);
  },
  refreshActivities(isRefresh = false) {
    if (this.data.loading) return;
    this.setData({ loading: true, showSkeleton: this.data.showSkeleton && !isRefresh });

    const finish = () => {
      this.setData({ loading: false });
      if (isRefresh) wx.stopPullDownRefresh();
    };

    try {
      const custom = wx.getStorageSync("customActivities") || [];
      const seeds = activitySeeds || [];
      const userTeams = getUserTeams();
      const signedMap = wx.getStorageSync("signedActivities") || {};
      const waitlistMap = wx.getStorageSync("waitlistActivities") || {};
      const attendedMap = wx.getStorageSync("attendedActivities") || {};

      const merged = [
        ...custom.map(item => ({ ...item, isCustom: true })),
        ...seeds.map(item => ({ ...item, isCustom: false }))
      ]
        .map(item => {
          const startStamp = parseStart(item.startAt);
          const visibility = item.visibility || "public";
          const teamAllowed = visibility === "team_only" ? userTeams.includes(item.teamId) : true;
          return {
            ...item,
            isCustom: !!item.isCustom,
            isTeamOnly: visibility === "team_only",
            teamAllowed,
            _startStamp: startStamp,
            isSigned: !!signedMap[item._id],
            isWaitlisted: !!waitlistMap[item._id] && !signedMap[item._id],
            isAttended: !!attendedMap[item._id],
            isStartingSoon: isStartingSoon(startStamp)
          };
        })
        .filter(item => (item.isTeamOnly ? item.teamAllowed : true))
        .sort((a, b) => a._startStamp - b._startStamp);

      this.setData({ allActivities: merged }, () => {
        this.applyFilter();
        this.setData({ showSkeleton: false });
        finish();
      });
    } catch (err) {
      showError("活动加载失败，请稍后再试", "list.refreshActivities", err);
      this.setData({ loading: false, showSkeleton: false });
      if (isRefresh) wx.stopPullDownRefresh();
    }
  },
  applyFilter() {
    const now = Date.now();
    const { searchTerm, filter, dateFilter, specificDate, allActivities } = this.data;

    const upcoming = allActivities.filter(item => item._startStamp >= now || item._startStamp === Infinity);

    const rangeFiltered = upcoming.filter(item => {
      if (specificDate) return true;
      if (dateFilter === "all") return true;
      if (item._startStamp === Infinity) return false;
      const diff = item._startStamp - now;
      if (dateFilter === "week") return diff <= WEEK_RANGE;
      if (dateFilter === "month") return diff <= MONTH_RANGE;
      return true;
    });

    const dateFiltered = specificDate
      ? rangeFiltered.filter(item => item._startStamp !== Infinity && formatDateKey(item._startStamp) === specificDate)
      : rangeFiltered;

    const keyword = searchTerm.toLowerCase();
    const statusFiltered = dateFiltered.filter(item => {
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
    if (!id) {
      showError("未找到活动信息", "list.handleOpen");
      return;
    }
    const activity = this.data.activities.find(item => item._id === id);
    if (!activity) {
      showError("活动已不存在", "list.handleOpen");
      return;
    }
    wx.navigateTo({ url: `/pages/activity/detail?id=${id}` });
  },
  handleGoCreate() {
    wx.navigateTo({
      url: "/pages/activity/create",
      fail: () => showError("页面暂不可用", "list.handleGoCreateFail")
    });
  }
});
const { fetchVenues } = require("../../utils/venue");

const CITY_OPTIONS = ["全部", "上海", "北京", "深圳", "广州"];
const ACTIVITY_OPTIONS = ["足球", "篮球", "羽毛球", "飞盘", "乒乓球", "排球", "其他"];
const DEFAULT_ACTIVITY = ACTIVITY_OPTIONS[0];
const STORAGE_KEY_ACTIVITY = "venue_last_activity";

const buildDateOptions = () => {
  const today = new Date();
  const weekdays = ["日", "一", "二", "三", "四", "五", "六"];
  return Array.from({ length: 7 }).map((_, idx) => {
    const date = new Date(today.getTime() + idx * 24 * 60 * 60 * 1000);
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    const w = weekdays[date.getDay()];
    return { label: `${m}/${d} 周${w}`, value: `${y}-${m}-${d}` };
  });
};

const guessCityByCoord = (lat, lng) => {
  if (lat >= 38) return "北京";
  if (lat >= 30 && lng >= 119 && lng <= 123) return "上海";
  if (lat >= 22 && lat <= 25) return "广州";
  return "深圳";
};

Page({
  data: {
    loading: true,
    venues: [],
    cityOptions: CITY_OPTIONS,
    cityIndex: 0,
    activityOptions: ACTIVITY_OPTIONS,
    activeActivity: DEFAULT_ACTIVITY,
    showActivitySheet: false,
    dateOptions: buildDateOptions(),
    dateIndex: 0,
    selectedDate: "",
    emptyText: "暂无符合条件的场馆",
    locationText: "定位中..."
  },

  onLoad(options = {}) {
    const cityParam = decodeURIComponent(options.city || "");
    const idx = CITY_OPTIONS.indexOf(cityParam);
    const storedActivity = wx.getStorageSync(STORAGE_KEY_ACTIVITY);
    this.setData(
      {
        cityIndex: idx >= 0 ? idx : 0,
        activeActivity: ACTIVITY_OPTIONS.includes(storedActivity) ? storedActivity : DEFAULT_ACTIVITY,
        selectedDate: this.data?.dateOptions?.[0]?.value || ""
      },
      () => {
        this.initLocation(idx >= 0 ? cityParam : "");
        this.loadVenues();
      }
    );
  },

  initLocation(preferredCity) {
    wx.getLocation({
      type: "gcj02",
      success: ({ latitude, longitude }) => {
        const city = guessCityByCoord(latitude, longitude);
        this.setData({ locationText: `当前位置：${city}` });
        if (!preferredCity) {
          const idx = CITY_OPTIONS.indexOf(city);
          if (idx > 0 && idx !== this.data.cityIndex) {
            this.setData({ cityIndex: idx }, () => this.loadVenues());
          }
        }
      },
      fail: () => this.setData({ locationText: "定位失败" })
    });
  },

  loadVenues() {
    const city = this.data.cityOptions[this.data.cityIndex];
    const sport = this.data.activeActivity || DEFAULT_ACTIVITY;
    const date = this.data.selectedDate || this.data.dateOptions[0]?.value;
    this.setData({ loading: true });
    fetchVenues({ city, sport, date }).then(list => {
      this.setData({ venues: list, loading: false });
    });
  },

  handleActivityTap() {
    this.setData({ showActivitySheet: true });
  },

  handleSelectActivity(e) {
    const { value } = e.currentTarget.dataset;
    if (!value) return;
    const nextValue = ACTIVITY_OPTIONS.includes(value) ? value : DEFAULT_ACTIVITY;
    if (nextValue !== this.data.activeActivity) {
      this.setData({ activeActivity: nextValue }, () => {
        wx.setStorageSync(STORAGE_KEY_ACTIVITY, nextValue);
        this.loadVenues();
      });
    }
    this.setData({ showActivitySheet: false });
  },

  handleCloseActivitySheet() {
    this.setData({ showActivitySheet: false });
  },

  stopPropagation() {},

  handleDateChange(e) {
    const idx = Number(e.detail.value || 0);
    if (idx === this.data.dateIndex) return;
    this.setData(
      {
        dateIndex: idx,
        selectedDate: this.data.dateOptions[idx]?.value
      },
      () => this.loadVenues()
    );
  },

  handleCityChange(e) {
    const idx = Number(e.detail.value || 0);
    if (idx === this.data.cityIndex) return;
    this.setData({ cityIndex: idx }, () => this.loadVenues());
  },

  handleOpenDetail(e) {
    const { id } = e.currentTarget.dataset;
    if (!id) return;
    wx.navigateTo({ url: `/pages/venue/detail?id=${id}` });
  }
});
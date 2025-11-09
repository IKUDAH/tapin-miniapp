const { activities: activitySeeds } = require("../../utils/activity");

const getCustomActivities = () => {
  const data = wx.getStorageSync("customActivities");
  return Array.isArray(data) ? data : [];
};

const getSignedMap = () => wx.getStorageSync("signedActivities") || {};

const parseStart = val => {
  if (!val || val === "待定") return null;
  const stamp = Date.parse(val.replace(/-/g, "/"));
  return Number.isNaN(stamp) ? null : stamp;
};

const formatDateKey = stamp => {
  const date = new Date(stamp);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

const buildCalendarDays = (year, month) => {
  const firstDay = new Date(year, month, 1);
  const startWeekday = firstDay.getDay() || 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const days = [];
  for (let i = 1; i < startWeekday; i += 1) {
    days.push({ label: "", key: `prev-${i}`, hasActivity: false });
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = new Date(year, month, day);
    const key = formatDateKey(date.getTime());
    days.push({
      label: String(day),
      key,
      hasActivity: false,
      isToday: false
    });
  }
  return days;
};

Page({
  data: {
    year: 0,
    month: 0,
    monthLabel: "",
    calendarDays: [],
    groupedActivities: {},
    signedMap: {},
    selectedDate: "",
    activitiesForSelected: []
  },
  onLoad() {
    const now = new Date();
    this.initCalendar(now.getFullYear(), now.getMonth());
    this.loadActivities();
  },
  initCalendar(year, month) {
    const monthLabel = `${year} 年 ${month + 1} 月`;
    const todayKey = formatDateKey(new Date().setHours(0, 0, 0, 0));
    const calendarDays = buildCalendarDays(year, month).map(day =>
      day.key === todayKey ? { ...day, isToday: true } : day
    );
    this.setData({ year, month, monthLabel, calendarDays });
  },
  loadActivities() {
    const custom = getCustomActivities();
    const list = [...custom.map(item => ({ ...item, isCustom: true })), ...activitySeeds];
    const valid = list
      .map(item => {
        const stamp = parseStart(item.startAt);
        return stamp ? { ...item, stamp } : null;
      })
      .filter(Boolean)
      .sort((a, b) => a.stamp - b.stamp);

    const grouped = valid.reduce((acc, item) => {
      const key = formatDateKey(item.stamp);
      if (!acc[key]) acc[key] = [];
      acc[key].push(item);
      return acc;
    }, {});

    const calendarDays = this.data.calendarDays.map(day => {
      if (!day.key || day.key.startsWith("prev-")) return day;
      return { ...day, hasActivity: !!grouped[day.key] };
    });

    const signedMap = getSignedMap();
    const selectedDate = this.data.selectedDate || (valid[0] ? formatDateKey(valid[0].stamp) : "");

    this.setData({
      groupedActivities: grouped,
      calendarDays,
      signedMap,
      selectedDate,
      activitiesForSelected: selectedDate ? grouped[selectedDate] || [] : []
    });
  },
  handleChangeMonth(e) {
    const { direction } = e.currentTarget.dataset;
    const { year, month } = this.data;
    const next = new Date(year, month + (direction === "prev" ? -1 : 1), 1);
    this.initCalendar(next.getFullYear(), next.getMonth());
    this.loadActivities();
  },
  handleSelectDate(e) {
    const { key } = e.currentTarget.dataset;
    if (!key || key.startsWith("prev-")) return;
    this.setData({
      selectedDate: key,
      activitiesForSelected: this.data.groupedActivities[key] || []
    });
  },
  handleOpenDetail(e) {
    const { id } = e.currentTarget.dataset;
    if (!id) return;
    wx.navigateTo({ url: `/pages/activity/detail?id=${id}` });
  },
  handleViewInList() {
    const { selectedDate, groupedActivities } = this.data;
    if (!selectedDate || !groupedActivities[selectedDate]) {
      wx.showToast({ title: "请选择有活动的日期", icon: "none" });
      return;
    }
    wx.setStorageSync("calendarSelectedDate", selectedDate);
    wx.navigateBack({ delta: 1 });
  }
});
const { activities: activitySeeds } = require("../../utils/activity");
const { showError } = require("../../utils/feedback");

const getCustomActivities = () => {
  const data = wx.getStorageSync("customActivities");
  return Array.isArray(data) ? data : [];
};

const getSignedMap = () => wx.getStorageSync("signedActivities") || {};

const parseStart = val => {
  if (!val || val === "待定") return null;
  const normalized = val.replace("T", " ").trim();
  let stamp = Date.parse(normalized.replace(/-/g, "/"));
  if (Number.isNaN(stamp)) {
    const [datePart, timePart = "00:00"] = normalized.split(" ");
    const [year, month, day] = datePart.split(/[-/]/).map(Number);
    if (!year || !month || !day) return null;
    const [hour = 0, minute = 0] = timePart.split(":").map(Number);
    stamp = new Date(year, month - 1, day, hour, minute, 0, 0).getTime();
  }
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

const getStartOfWeek = date => {
  const base = new Date(date);
  if (Number.isNaN(base.getTime())) return new Date();
  const day = base.getDay() === 0 ? 7 : base.getDay();
  base.setHours(0, 0, 0, 0);
  base.setDate(base.getDate() - (day - 1));
  return base;
};

const buildWeekDaysFromDate = dateKey => {
  const base = dateKey ? new Date(dateKey.replace(/-/g, "/")) : new Date();
  const start = getStartOfWeek(base);
  const todayKey = formatDateKey(Date.now());
  const days = [];
  for (let i = 0; i < 7; i += 1) {
    const current = new Date(start);
    current.setDate(start.getDate() + i);
    const key = formatDateKey(current.getTime());
    const month = String(current.getMonth() + 1).padStart(2, "0");
    const day = String(current.getDate()).padStart(2, "0");
    days.push({
      label: day,
      display: `${month}/${day}`,
      key,
      hasActivity: false,
      isToday: key === todayKey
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
    weekDays: [],
    groupedActivities: {},
    signedMap: {},
    selectedDate: "",
    activitiesForSelected: [],
    viewMode: "month",
    showHistory: false
  },
  onLoad() {
    const now = new Date();
    this.initCalendar(now.getFullYear(), now.getMonth());
    this.loadActivities();
  },
  initCalendar(year, month) {
    const monthLabel = `${year} 年 ${month + 1} 月`;
    const todayKey = formatDateKey(new Date().getTime());
    const calendarDays = buildCalendarDays(year, month).map(day =>
      day.key === todayKey ? { ...day, isToday: true } : day
    );
    this.setData({ year, month, monthLabel, calendarDays });
  },
  loadActivities() {
    try {
      const custom = getCustomActivities();
      const list = [...custom.map(item => ({ ...item, isCustom: true })), ...activitySeeds];
      const showHistory = this.data.showHistory;
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const floor = today.getTime();

      const valid = list
        .map(item => {
          const stamp = parseStart(item.startAt);
          return stamp ? { ...item, stamp } : null;
        })
        .filter(item => item && (showHistory || item.stamp >= floor))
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

      const availableDates = [...new Set(valid.map(item => formatDateKey(item.stamp)))];
      let selectedDate = this.data.selectedDate;
      if (!selectedDate || !availableDates.includes(selectedDate)) {
        const upcoming = valid.find(item => item.stamp >= Date.now());
        selectedDate = upcoming ? formatDateKey(upcoming.stamp) : availableDates[0] || "";
      }

      const weekBase = selectedDate || formatDateKey(Date.now());
      const weekDays = buildWeekDaysFromDate(weekBase).map(day => ({
        ...day,
        hasActivity: !!grouped[day.key]
      }));

      const signedMap = getSignedMap();

      this.setData({
        groupedActivities: grouped,
        calendarDays,
        weekDays,
        signedMap,
        selectedDate,
        activitiesForSelected: selectedDate ? grouped[selectedDate] || [] : []
      });
    } catch (err) {
      showError("活动加载失败，请稍后再试", "calendar.loadActivities", err);
    }
  },
  handleChangeMonth(e) {
    if (this.data.viewMode === "week") return;
    const { direction } = e.currentTarget.dataset;
    const { year, month } = this.data;
    const next = new Date(year, month + (direction === "prev" ? -1 : 1), 1);
    this.initCalendar(next.getFullYear(), next.getMonth());
    this.loadActivities();
  },
  handleToggleViewMode() {
    const nextMode = this.data.viewMode === "month" ? "week" : "month";
    const baseKey = this.data.selectedDate || formatDateKey(Date.now());
    const weekDays = buildWeekDaysFromDate(baseKey).map(day => ({
      ...day,
      hasActivity: !!this.data.groupedActivities[day.key]
    }));
    this.setData({ viewMode: nextMode, weekDays });
  },
  handleToggleHistory() {
    this.setData({ showHistory: !this.data.showHistory }, () => this.loadActivities());
  },
  handleGoToday() {
    const today = new Date();
    const key = formatDateKey(today.getTime());
    this.initCalendar(today.getFullYear(), today.getMonth());
    this.setData({ selectedDate: key }, () => this.loadActivities());
  },
  handleSelectDate(e) {
    const { key } = e.currentTarget.dataset;
    if (!key || key.startsWith("prev-")) return;
    const updates = {
      selectedDate: key,
      activitiesForSelected: this.data.groupedActivities[key] || []
    };
    if (this.data.viewMode === "week") {
      updates.weekDays = buildWeekDaysFromDate(key).map(day => ({
        ...day,
        hasActivity: !!this.data.groupedActivities[day.key]
      }));
    }
    this.setData(updates);
  },
  handleOpenDetail(e) {
    const { id } = e.currentTarget.dataset;
    if (!id) return;
    wx.navigateTo({ url: `/pages/activity/detail?id=${id}` });
  },
  handleViewInList() {
    const { selectedDate, groupedActivities } = this.data;
    if (!selectedDate || !groupedActivities[selectedDate]) {
      showError("请选择有活动的日期", "calendar.viewInList");
      return;
    }
    wx.setStorageSync("calendarSelectedDate", selectedDate);
    wx.navigateBack({ delta: 1 });
  }
});
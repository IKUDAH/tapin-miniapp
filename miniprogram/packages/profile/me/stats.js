// TODO: 接口对接阶段替换为云端数据；getSignupHistory、getAttendanceHistory 对接云端
const RANGE_OPTIONS = ["近 30 天", "本赛季", "全部时间"];

const SIGNUP_STATUS_META = {
  confirmed: { label: "已确认", className: "confirmed" },
  pending: { label: "待确认", className: "pending" },
  canceled: { label: "已取消", className: "canceled" }
};

const ATTEND_STATUS_META = {
  present: { label: "出勤", className: "present" },
  standby: { label: "候补", className: "standby" },
  absent: { label: "缺席", className: "absent" }
};

const mockSignups = () => [
  { id: "s1", title: "TapIn 周末联赛第 8 轮", date: "2024-10-20", time: "18:00", team: "TapIn United", status: "confirmed" },
  { id: "s2", title: "TapIn 训练营", date: "2024-10-12", time: "20:00", team: "TapIn United", status: "pending" },
  { id: "s3", title: "嘉年华友谊赛", date: "2024-09-25", time: "19:30", team: "TapIn United", status: "confirmed" },
  { id: "s4", title: "社区公益赛", date: "2024-09-10", time: "17:30", team: "TapIn United", status: "canceled" }
];

const mockAttendance = () => [
  { id: "a1", title: "周末联赛第 7 轮", date: "2024-10-06", time: "18:00", team: "TapIn United", status: "present" },
  { id: "a2", title: "周中训练", date: "2024-09-29", time: "20:00", team: "TapIn United", status: "standby" },
  { id: "a3", title: "城市杯四强赛", date: "2024-09-22", time: "19:00", team: "TapIn United", status: "present" },
  { id: "a4", title: "嘉年华友谊赛", date: "2024-09-15", time: "17:30", team: "TapIn United", status: "absent" }
];

const MODE_CONFIG = {
  signups: {
    navTitle: "我的报名",
    summaryTitle: "报名概览",
    filters: [
      { key: "all", label: "全部" },
      { key: "confirmed", label: "已确认" },
      { key: "pending", label: "待确认" },
      { key: "canceled", label: "已取消" }
    ],
    summaryFields: [
      { key: "confirmed", label: "已确认", valueClass: "confirmed" },
      { key: "pending", label: "待确认", valueClass: "pending" },
      { key: "canceled", label: "已取消", valueClass: "canceled" }
    ],
    statusMeta: SIGNUP_STATUS_META,
    positiveStatuses: ["confirmed"],
    fetcher: mockSignups
  },
  attendance: {
    navTitle: "出勤记录",
    summaryTitle: "出勤概览",
    filters: [
      { key: "all", label: "全部" },
      { key: "present", label: "出勤" },
      { key: "standby", label: "候补" },
      { key: "absent", label: "缺席" }
    ],
    summaryFields: [
      { key: "present", label: "出勤", valueClass: "present" },
      { key: "standby", label: "候补", valueClass: "standby" },
      { key: "absent", label: "缺席", valueClass: "absent" }
    ],
    statusMeta: ATTEND_STATUS_META,
    positiveStatuses: ["present"],
    fetcher: mockAttendance
  }
};

const normalizeMode = mode =>
  String(mode || "")
    .trim()
    .toLowerCase() === "attendance"
    ? "attendance"
    : "signups";

const parseDate = str => {
  if (!str) return null;
  const normalized = str.replace(/-/g, "/");
  const date = new Date(normalized);
  return Number.isNaN(date.getTime()) ? null : date;
};

Page({
  data: {
    mode: "signups",
    summaryTitle: "",
    highlight: null,
    rangeOptions: RANGE_OPTIONS,
    rangeIndex: 0,
    filters: [],
    activeFilter: "all",
    summaryFields: [],
    statusMeta: {},
    positiveStatuses: [],
    summary: { total: 0, rate: "0%" },
    records: [],
    displayRecords: []
  },

  onLoad(options = {}) {
    const mode = normalizeMode(options.mode);
    const config = MODE_CONFIG[mode];
    wx.setNavigationBarTitle({ title: config.navTitle });
    this.setData(
      {
        mode,
        summaryTitle: config.summaryTitle,
        filters: config.filters,
        summaryFields: config.summaryFields,
        statusMeta: config.statusMeta,
        positiveStatuses: config.positiveStatuses,
        activeFilter: "all"
      },
      () => this.loadData(config)
    );
  },

  loadData(config) {
    const rows = (config.fetcher || (() => []))();
    const decorated = rows
      .map(item => ({
        ...item,
        dateObj: parseDate(item.date),
        statusLabel: config.statusMeta[item.status]?.label || "未知",
        statusClass: config.statusMeta[item.status]?.className || "neutral"
      }))
      .sort((a, b) => (b.dateObj || 0) - (a.dateObj || 0));
    const summary = this.buildSummary(decorated, config.positiveStatuses);
    this.setData(
      {
        records: decorated,
        summary
      },
      () => this.applyFilter()
    );
  },

  buildSummary(list, positives) {
    const totals = list.reduce(
      (acc, item) => {
        acc.total += 1;
        acc[item.status] = (acc[item.status] || 0) + 1;
        return acc;
      },
      { total: 0 }
    );
    const good = (positives || []).reduce((sum, key) => sum + (totals[key] || 0), 0);
    const rate = totals.total ? Math.round((good / totals.total) * 100) : 0;
    return { ...totals, total: totals.total, rate: `${rate}%` };
  },

  applyFilter() {
    const { mode, activeFilter, records, statusMeta } = this.data;
    const filtered =
      activeFilter === "all"
        ? records
        : records.filter(item => item.status === activeFilter);
    if (mode === "signups") {
      const highlight = this.pickHighlight(filtered);
      const list = highlight
        ? filtered.filter(item => item.id !== highlight.id)
        : filtered;
      this.setData({ highlight, displayRecords: list });
      return;
    }
    const attendanceList = filtered.map(item => ({
      ...item,
      statusLabel: statusMeta[item.status]?.label || "未知",
      statusClass: statusMeta[item.status]?.className || "neutral"
    }));
    this.setData({ highlight: null, displayRecords: attendanceList });
  },

  pickHighlight(list) {
    if (!list.length) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const future = list
      .filter(item => item.dateObj && item.dateObj >= today)
      .sort((a, b) => (a.dateObj || 0) - (b.dateObj || 0));
    return future[0] || list[0];
  },

  handleFilterTap(e) {
    const { key } = e.currentTarget.dataset;
    if (!key || key === this.data.activeFilter) return;
    this.setData({ activeFilter: key }, () => this.applyFilter());
  },

  handleRangeChange(e) {
    const index = Number(e.detail.value || 0);
    this.setData({ rangeIndex: index });
    wx.showToast({ title: `${this.data.rangeOptions[index]}（占位）`, icon: "none" });
  },

  handleOpenDetail(e) {
    const { id } = e.currentTarget.dataset;
    if (!id) return;
    wx.navigateTo({
      url: `/pages/activity/detail/detail?id=${id}`,
      fail: () => wx.showToast({ title: "活动详情暂不可用", icon: "none" })
    });
  },

  handleSearchTap() {
    wx.switchTab({
      url: "/pages/activity/list/list",
      fail: () => wx.showToast({ title: "活动列表暂不可用", icon: "none" })
    });
  }
});
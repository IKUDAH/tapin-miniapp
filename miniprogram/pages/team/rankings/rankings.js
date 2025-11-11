// pages/team/rankings/rankings.js
const { getMockRankings } = require("../../../utils/mock");

const DEFAULT_SEASONS = ["2024-2025 赛季", "2023-2024 赛季", "全部数据"];
const CATEGORIES = [
  { key: "attendance", label: "出勤" },
  { key: "goals", label: "进球" },
  { key: "assists", label: "助攻" }
];

Page({
  data: {
    teamId: "",
    categories: CATEGORIES,
    activeCategory: "attendance",
    seasons: DEFAULT_SEASONS,
    seasonIndex: 0,
    seasonLabel: DEFAULT_SEASONS[0],
    rankings: []
  },
  onLoad(options = {}) {
    const teamId = options.teamId || "t1";
    this.setData({ teamId }, () => this.loadRankings());
    wx.setNavigationBarTitle({ title: "球队榜单" });
  },
  loadRankings() {
    const { teamId, activeCategory, seasonIndex, seasons } = this.data;
    const season = seasons[seasonIndex] || seasons[0];
    const dataSource = getMockRankings
      ? getMockRankings(teamId, { category: activeCategory, season })
      : null;

    const mockFallback = [
      {
        id: "m1",
        name: "Alex Chen",
        avatar: "https://picsum.photos/seed/rank1/120",
        value: activeCategory === "attendance" ? 18 : 26,
        unit:
          activeCategory === "attendance"
            ? "场"
            : activeCategory === "goals"
            ? "球"
            : "次"
      },
      {
        id: "m2",
        name: "Jamie Lee",
        avatar: "https://picsum.photos/seed/rank2/120",
        value: activeCategory === "attendance" ? 17 : 19,
        unit:
          activeCategory === "attendance"
            ? "场"
            : activeCategory === "goals"
            ? "球"
            : "次"
      },
      {
        id: "m3",
        name: "Taylor Wu",
        avatar: "https://picsum.photos/seed/rank3/120",
        value: activeCategory === "attendance" ? 16 : 15,
        unit:
          activeCategory === "attendance"
            ? "场"
            : activeCategory === "goals"
            ? "球"
            : "次"
      }
    ];

    const list = Array.isArray(dataSource) && dataSource.length ? dataSource : mockFallback;
    const enriched = list.map((item, index) => ({
      ...item,
      rank: index + 1,
      unit:
        item.unit ||
        (activeCategory === "attendance"
          ? "场"
          : activeCategory === "goals"
          ? "球"
          : "次"),
      value: typeof item.value === "number" ? item.value : Number(item.value) || 0
    }));
    this.setData({
      rankings: enriched,
      seasonLabel: season
    });
  },
  handleCategoryTap(e) {
    const { key } = e.currentTarget.dataset;
    if (!key || key === this.data.activeCategory) return;
    this.setData({ activeCategory: key }, () => this.loadRankings());
  },
  handleSeasonChange(e) {
    const index = Number(e.detail.value || 0);
    this.setData({ seasonIndex: index }, () => this.loadRankings());
  }
});
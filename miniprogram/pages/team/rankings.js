// rankings.js - 球队排名页面逻辑

Page({
  data: {
    teamId: "",
    seasonOptions: ["本赛季", "上一赛季", "全部赛季"],
    seasonIndex: 0,
    metrics: [
      { id: "attend", label: "出勤" },
      { id: "goals", label: "进球" },
      { id: "assists", label: "助攻" }
    ],
    activeMetric: "attend",
    rankings: []
  },
  onLoad(options = {}) {
    const teamId = options.teamId || "t1";
    this.setData({ teamId }, () => this.loadRankings());
  },
  loadRankings() {
    const list = getMockRankings(this.data.activeMetric) || [];
    const normalized = list.map((item, index) => ({
      id: item.id || `${this.data.activeMetric}-${index}`,
      name: item.name || "未命名成员",
      avatar: item.avatar || "",
      roleLabel: item.roleLabel || "",
      value:
        item.value ??
        item.metricValue ??
        item.count ??
        item.goals ??
        item.assists ??
        item.attend ??
        0
    }));
    this.setData({ rankings: normalized });
  },
  handleMetricChange(e) {
    const { metric } = e.currentTarget.dataset;
    if (!metric || metric === this.data.activeMetric) return;
    this.setData({ activeMetric: metric }, () => this.loadRankings());
  },
  handleSeasonChange(e) {
    const index = Number(e.detail.value || 0);
    if (Number.isNaN(index) || index === this.data.seasonIndex) return;
    this.setData({ seasonIndex: index }, () => this.loadRankings());
  }
});

const { getMockRankings } = require("../../../utils/mock");
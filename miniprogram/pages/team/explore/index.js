const { fetchTeams } = require("../../../utils/team");

const USER_TEAM_IDS = ["team-001", "team-005"];
const guessCityByCoord = (lat, lng) => {
  if (lat >= 38) return "北京";
  if (lat >= 30 && lng >= 119 && lng <= 123) return "上海";
  if (lat >= 22 && lat <= 25) return "广州";
  return "深圳";
};

Page({
  data: {
    loading: true,
    locationText: "定位中...",
    searchTerm: "",
    myTeams: [],
    otherTeams: [],
    sameCityTeams: [],
    selectedCity: "",
    hasMoreMine: false
  },

  onLoad() {
    this.initLocation();
    this.loadTeams();
  },

  initLocation() {
    wx.getLocation({
      type: "gcj02",
      success: ({ latitude, longitude }) => {
        const city = guessCityByCoord(latitude, longitude);
        this.setData({ locationText: `当前位置：${city}`, selectedCity: city }, () =>
          this.filterTeams()
        );
      },
      fail: () => this.setData({ locationText: "定位失败", selectedCity: "" })
    });
  },

  loadTeams() {
    this.setData({ loading: true });
    fetchTeams().then(list => {
      const myTeams = list.filter(item => USER_TEAM_IDS.includes(item.id));
      const otherTeams = list.filter(item => !USER_TEAM_IDS.includes(item.id));
      this.setData(
        {
          allTeams: list,
          myTeams,
          otherTeams,
          hasMoreMine: myTeams.length > 2,
          loading: false
        },
        () => this.filterTeams()
      );
    });
  },

  filterTeams() {
    const { allTeams = [], selectedCity, searchTerm } = this.data;
    const keyword = searchTerm.trim().toLowerCase();
    const filtered = allTeams.filter(item => {
      const matchCity = !selectedCity || item.city === selectedCity;
      const matchKeyword =
        !keyword ||
        item.name.toLowerCase().includes(keyword) ||
        (item.captain || "").toLowerCase().includes(keyword);
      return matchCity && matchKeyword;
    });
    this.setData({ sameCityTeams: filtered });
  },

  handleSearchInput(e) {
    this.setData({ searchTerm: e.detail.value || "" }, () => this.filterTeams());
  },

  handleClearSearch() {
    this.setData({ searchTerm: "" }, () => this.filterTeams());
  },

  handleTapMyTeam(e) {
    const { id } = e.currentTarget.dataset;
    if (!id) return;
    wx.navigateTo({ url: `/pages/team/home/home?id=${id}` });
  },

  handleTapTeam(e) {
    const { id } = e.currentTarget.dataset;
    if (!id) return;
    wx.navigateTo({ url: `/pages/team/home/home?id=${id}` });
  }
});
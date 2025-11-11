// TODO: 接口对接阶段替换为云端数据
// TODO: createTeam 对接云端
const STORAGE_KEY = "customTeams";
const MY_TEAMS_KEY = "myTeams";
const HOME_PAGE_PATH = "/pages/team/home/home";

const normalizeName = str => (str || "").trim();

Page({
  data: {
    form: {
      name: "",
      venue: "",
      description: ""
    },
    errors: {},
    sourceTeamId: ""
  },
  onLoad(options = {}) {
    const teamId = options.teamId || "";
    this.setData({ sourceTeamId: teamId });
  },
  handleInput(e) {
    const { field } = e.currentTarget.dataset;
    if (!field) return;
    this.setData({
      [`form.${field}`]: e.detail.value
    });
  },
  validateForm() {
    const errors = {};
    const name = normalizeName(this.data.form.name);
    if (!name) {
      errors.name = "请填写队名";
    } else if (name.length > 24) {
      errors.name = "队名不超过 24 个字符";
    }
    const venue = normalizeName(this.data.form.venue);
    if (venue && venue.length > 32) {
      errors.venue = "主场不超过 32 个字符";
    }
    const description = normalizeName(this.data.form.description);
    if (description && description.length > 160) {
      errors.description = "简介不超过 160 个字符";
    }
    this.setData({ errors });
    return Object.keys(errors).length === 0;
  },
  handleSubmit() {
    if (!this.validateForm()) {
      wx.showToast({ title: "请检查填写信息", icon: "none" });
      return;
    }
    this.createTeam();
  },
  handleQuickCreate() {
    if (!this.validateForm()) {
      wx.showToast({ title: "请先填写队名", icon: "none" });
      return;
    }
    this.createTeam();
  },
  createTeam() {
    const name = normalizeName(this.data.form.name);
    const teamId = `t_${Date.now()}`;
    const team = {
      id: teamId,
      name,
      venue: normalizeName(this.data.form.venue),
      description: normalizeName(this.data.form.description),
      createdAt: Date.now()
    };

    this.persistTeam(team);

    wx.showToast({ title: "创建成功", icon: "success", duration: 800 });
    setTimeout(() => {
      wx.redirectTo({
        url: `${HOME_PAGE_PATH}?teamId=${teamId}`,
        fail: () => {
          wx.redirectTo({ url: `/pages/team/home/home?teamId=${teamId}` });
        }
      });
    }, 800);
  },
  persistTeam(team) {
    const existingTeams = wx.getStorageSync(STORAGE_KEY);
    const teams = Array.isArray(existingTeams) ? existingTeams : [];
    const filtered = teams.filter(item => item && item.id !== team.id);
    wx.setStorageSync(STORAGE_KEY, [team, ...filtered]);

    const myTeams = wx.getStorageSync(MY_TEAMS_KEY);
    const list = Array.isArray(myTeams) ? myTeams : [];
    const next = [
      { id: team.id, name: team.name, role: "owner", isMember: true },
      ...list.filter(item => item && item.id !== team.id)
    ];
    wx.setStorageSync(MY_TEAMS_KEY, next);
  }
});
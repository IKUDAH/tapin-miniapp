const TEAM_MOCK = [
  {
    id: "team-001",
    name: "TapIn United",
    city: "上海",
    foundedAt: "2019-06-12",
    memberCount: 28,
    captain: "Alex Chen",
    captainAvatar: "https://picsum.photos/seed/team001/100",
    homeGround: "浦东足球公园",
    lastActivity: "2025-11-05 19:30 友谊赛",
    isInviteOnly: false,
    responseEta: "预计 24 小时内回复"
  },
  {
    id: "team-002",
    name: "浦东速度",
    city: "上海",
    foundedAt: "2021-03-08",
    memberCount: 18,
    captain: "Li Wei",
    captainAvatar: "https://picsum.photos/seed/team002/100",
    homeGround: "世纪公园球场",
    lastActivity: "2025-11-02 18:00 训练营",
    isInviteOnly: true,
    responseEta: ""
  },
  {
    id: "team-003",
    name: "京城锋线",
    city: "北京",
    foundedAt: "2017-11-21",
    memberCount: 32,
    captain: "Zhang Tao",
    captainAvatar: "https://picsum.photos/seed/team003/100",
    homeGround: "朝阳体育中心",
    lastActivity: "2025-10-30 20:00 联赛第8轮",
    isInviteOnly: false,
    responseEta: "预计 48 小时内回复"
  },
  {
    id: "team-004",
    name: "湾区战术家",
    city: "深圳",
    foundedAt: "2020-04-15",
    memberCount: 24,
    captain: "Emily Wong",
    captainAvatar: "https://picsum.photos/seed/team004/100",
    homeGround: "南山运动场",
    lastActivity: "2025-11-07 19:00 友谊赛",
    isInviteOnly: false,
    responseEta: "预计 12 小时内回复"
  },
  {
    id: "team-005",
    name: "魔都铁卫",
    city: "上海",
    foundedAt: "2018-09-01",
    memberCount: 26,
    captain: "Chen Yu",
    captainAvatar: "https://picsum.photos/seed/team005/100",
    homeGround: "虹口足球场",
    lastActivity: "2025-11-03 21:00 联赛杯",
    isInviteOnly: false,
    responseEta: "预计 36 小时内回复"
  }
];

const fetchTeams = () =>
  new Promise(resolve => {
    setTimeout(() => resolve(TEAM_MOCK), 200);
  });

const getTeamById = id => TEAM_MOCK.find(item => item.id === id);

module.exports = {
  TEAM_MOCK,
  fetchTeams,
  getTeamById
};
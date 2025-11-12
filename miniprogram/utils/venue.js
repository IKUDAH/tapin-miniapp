const VENUE_MOCK = [
  {
    id: "vx01",
    name: "TapIn 城市球场 · 徐汇",
    city: "上海",
    address: "徐汇区漕溪北路 88 号",
    cover: "https://picsum.photos/seed/venue1/640/360",
    tags: ["7 人制", "灯光草坪"],
    sports: ["足球"],
    priceRange: "¥420 起 / 90 分钟",
    openHours: "07:00 - 23:00",
    rating: 4.7,
    description: "专业级人造草坪，支持 5/7 人制，配套更衣及淋浴。"
  },
  {
    id: "vx02",
    name: "北体中心球场",
    city: "北京",
    address: "朝阳区惠新东街 12 号",
    cover: "https://picsum.photos/seed/venue2/640/360",
    tags: ["11 人制", "室外"],
    sports: ["足球"],
    priceRange: "¥680 起 / 120 分钟",
    openHours: "08:00 - 22:00",
    rating: 4.5,
    description: "标准 11 人制草坪，适合大型赛事及俱乐部训练。"
  },
  {
    id: "vx03",
    name: "湾区活力场 · 科技园",
    city: "深圳",
    address: "南山区科苑南路 66 号",
    cover: "https://picsum.photos/seed/venue3/640/360",
    tags: ["5 人制", "室内"],
    sports: ["足球", "篮球"],
    priceRange: "¥320 起 / 60 分钟",
    openHours: "09:00 - 24:00",
    rating: 4.6,
    description: "室内恒温球场，支持多项目预约，拥有专业计分系统。"
  },
  {
    id: "vx04",
    name: "TapIn 训练营基地",
    city: "上海",
    address: "浦东新区金科路 2266 号",
    cover: "https://picsum.photos/seed/venue4/640/360",
    tags: ["训练营", "青训"],
    sports: ["足球"],
    priceRange: "¥260 起 / 90 分钟",
    openHours: "08:00 - 21:00",
    rating: 4.8,
    description: "青训与成人提升课程，配套视频回放与战术分析。"
  }
];

const normalize = str => (str || "").toString().trim().toLowerCase();

const filterByParams = (list, { city, project, sport }) => {
  const cityKey = normalize(city);
  const projectKey = normalize(project);
  const sportKey = normalize(sport);
  return list.filter(item => {
    const cityMatch = !cityKey || cityKey === "全部" || normalize(item.city) === cityKey;
    const projectMatch =
      !projectKey ||
      projectKey === "全部" ||
      item.tags.some(tag => normalize(tag) === projectKey) ||
      item.sports.some(s => normalize(s) === projectKey);
    const sportMatch =
      !sportKey || sportKey === "全部" || item.sports.some(s => normalize(s) === sportKey);
    return cityMatch && projectMatch && sportMatch;
  });
};

const fetchVenues = (params = {}) =>
  new Promise(resolve => {
    const { city = "", project = "", sport = "" } = params;
    const filtered = filterByParams(VENUE_MOCK, { city, project, sport });
    setTimeout(() => resolve(filtered), 260);
  });

const getVenueById = id => VENUE_MOCK.find(item => item.id === id);

module.exports = {
  VENUE_MOCK,
  fetchVenues,
  getVenueById
};
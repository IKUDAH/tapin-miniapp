const activities = [
  {
    _id: "a1",
    title: "周末友谊赛",
    startAt: "2025-11-15 15:00",
    endAt: "2025-11-15 17:00",
    venue: "TapIn Arena",
    quota: 20,
    signed: 12,
    fee: "50 元 / 人",
    allowWaitlist: true,
    description: "友谊赛热身局，提前 15 分钟到场集合。",
    host: "TapIn FC",
    status: "open"
  },
  {
    _id: "a2",
    title: "体能训练营",
    startAt: "2025-11-20 19:30",
    endAt: "2025-11-20 21:00",
    venue: "TapIn Training Center",
    quota: 16,
    signed: 9,
    fee: "免费",
    allowWaitlist: false,
    description: "提高体能与核心力量的专项训练。",
    host: "TapIn FC",
    status: "open"
  }
].map(item => ({
  visibility: "public",
  teamId: "",
  teamName: "",
  ...item
}));

const activityMap = activities.reduce((acc, item) => {
  acc[item._id] = item;
  return acc;
}, {});

const getActivityById = id => {
  if (!id) return null;
  const custom = wx.getStorageSync("customActivities") || [];
  return activityMap[id] || custom.find(item => item._id === id) || null;
};

module.exports = { activities, activityMap, getActivityById };
// TODO: 接口对接阶段替换为云端数据

const mockTeams = [
  {
    id: "t1",
    name: "TapIn United",
    slogan: "一起热爱 · 一起进球",
    memberCount: 25,
    isMember: true,
    isAdmin: true
  },
  {
    id: "t2",
    name: "Downtown Hoopers",
    slogan: "Keep Ballin'",
    memberCount: 12,
    isMember: false,
    isAdmin: false
  }
];

const mockMembers = {
  t1: [
    {
      id: "m1",
      name: "Alex Chen",
      avatar: "https://picsum.photos/seed/alex/200",
      role: "captain",
      roleLabel: "队长",
      recentAttend: [true, true, false, true, true]
    },
    {
      id: "m2",
      name: "Jamie Li",
      avatar: "https://picsum.photos/seed/jamie/200",
      role: "vice",
      roleLabel: "副队",
      recentAttend: [true, false, false, true, true]
    },
    {
      id: "m3",
      name: "Chris Wu",
      avatar: "https://picsum.photos/seed/chris/200",
      role: "analyst",
      roleLabel: "数据官",
      recentAttend: [true, true, true, true, true]
    },
    {
      id: "m4",
      name: "Sam Gao",
      avatar: "https://picsum.photos/seed/sam/200",
      role: "member",
      roleLabel: "",
      recentAttend: [false, true, false, true, false]
    }
  ],
  t2: [
    {
      id: "m21",
      name: "Taylor Zhang",
      avatar: "https://picsum.photos/seed/taylor/200",
      role: "captain",
      roleLabel: "队长",
      recentAttend: [true, true, true, false, true]
    }
  ]
};

const mockRankings = {
  attend: [
    { id: "m1", name: "Alex Chen", avatar: "https://picsum.photos/seed/alex/200", value: 18, roleLabel: "队长" },
    { id: "m3", name: "Chris Wu", avatar: "https://picsum.photos/seed/chris/200", value: 17, roleLabel: "数据官" },
    { id: "m2", name: "Jamie Li", avatar: "https://picsum.photos/seed/jamie/200", value: 15, roleLabel: "副队" }
  ],
  goals: [
    { id: "m5", name: "Kevin Hu", avatar: "https://picsum.photos/seed/kevin/200", value: 22 },
    { id: "m1", name: "Alex Chen", avatar: "https://picsum.photos/seed/alex/200", value: 18, roleLabel: "队长" },
    { id: "m4", name: "Sam Gao", avatar: "https://picsum.photos/seed/sam/200", value: 15 }
  ],
  assists: [
    { id: "m3", name: "Chris Wu", avatar: "https://picsum.photos/seed/chris/200", value: 19, roleLabel: "数据官" },
    { id: "m6", name: "Liam Wang", avatar: "https://picsum.photos/seed/liam/200", value: 17 },
    { id: "m2", name: "Jamie Li", avatar: "https://picsum.photos/seed/jamie/200", value: 16, roleLabel: "副队" }
  ]
};

const mockActivities = {
  t1: [
    {
      _id: "a1",
      title: "周末友谊赛",
      startAt: "2025-11-15 15:00",
      venue: "TapIn Arena",
      quota: 20,
      signed: 12
    },
    {
      _id: "a2",
      title: "体能训练营",
      startAt: "2025-11-20 19:30",
      venue: "TapIn Training Center",
      quota: 16,
      signed: 9
    }
  ],
  t2: [
    {
      _id: "a21",
      title: "三对三挑战赛",
      startAt: "2025-11-18 19:00",
      venue: "City Park Court",
      quota: 12,
      signed: 8
    }
  ]
};

function getMockTeam(teamId) {
  return mockTeams.find(team => team.id === teamId) || mockTeams[0] || {};
}

function getMockMembers(teamId) {
  return mockMembers[teamId] || [];
}

function getMockRankings(metric = "attend") {
  return mockRankings[metric] || [];
}

function getMockActivities(teamId) {
  return mockActivities[teamId] || [];
}

module.exports = {
  getMockTeam,
  getMockMembers,
  getMockRankings,
  getMockActivities
};
# COPILOT_PLAN.md — 微信小程序（云开发）实施计划

> 作用：把本文件放到项目根目录，结合 VS Code + Copilot Chat 使用（建议固定触发词：`@workspace`），让 Copilot 按步骤生成代码与文件。风格：**极简界面**，**云开发**为后端。分队信息使用**独立阵容卡片**，活动详情页保持纯报名。

## 0. 目标与范围
- **核心目标**：微信群转发卡片 → 队友点开 → 登录后在「活动详情」**一键报名**；名额满则不可报（可选候补）；时间冲突硬拦截；支持非球队成员报名；**不展示分队信息**。
- **二级目标**：个人与球队统计（出勤=次数；总时长=Σ(结束-开始)；进球/助攻由管理员赛后录入，可选）。
- **智能创建**：当活动与最近模板相似时，提供**一键创建/顺延**建议，默认沿用场地/人数/费用/分队开关等；时间仅可选未来。

## 1. 技术栈与约束
- **小程序端**：原生 WXML/WXSS/JS（或 TS），分包：`core（报名/详情）`、`manage（管理/阵容）`、`profile（我的/统计）`。
- **后端**：微信云开发（TCB）Cloud Functions（Node.js 18+），云数据库、云存储、订阅消息。
- **UI 风格**：极简、留白、少色彩；统一圆角 12/16，阴影弱化；列表/卡片优先。

---

## 2. 项目结构（让 Copilot 生成）
> 在 VS Code 里对 Copilot 说：
> **Prompt**：`@workspace 根据 COPILOT_PLAN.md 生成以下目录与空文件，并填充基础模板注释：`
/miniprogram/
app.js
app.json
app.wxss
/pages/
/activity/
detail.js
detail.wxml
detail.wxss
success.js
success.wxml
success.wxss
create.js
create.wxml
create.wxss
manage.js
manage.wxml
manage.wxss
/lineup/
view.js
view.wxml
view.wxss
manage.js
manage.wxml
manage.wxss
/me/
home.{js,wxml,wxss}
stats.{js,wxml,wxss}
/team/
home.{js,wxml,wxss}
rankings.{js,wxml,wxss}
/components/
button-primary/
index.{js,wxml,wxss,json}
stat-row/
index.{js,wxml,wxss,json}
empty/
index.{js,wxml,wxss,json}
/cloudfunctions/
createActivity/index.js
signUp/index.js
publishLineup/index.js
smartSuggestCreate/index.js
getActivity/index.js
listActivities/index.js
cancelSignup/index.js
getStats/index.js
adminUpdateCapacity/index.js
checkConflict/index.js
notify/index.js
/scripts/
seed.mock.js
dev.reset.js
/docs/
SCHEMAS.md
API.md
UX_GUIDE.md
.eslintrc.json
.prettierrc
README.md
COPILOT_PLAN.md

php
复制代码

---

## 3. 数据模型（复制到 `/docs/SCHEMAS.md`）
```ts
// Activity（活动）
{
  _id: string,
  teamId: string,
  title: string,
  startAt: number, // ms
  endAt: number,   // ms, > startAt, 仅未来
  venueId?: string,
  capacity: number,
  fee?: { type: 'AA' | 'fixed' | 'free', amount?: number },
  deadline?: number, // 可空；若无则报名开放到 startAt
  remark?: string,
  status: 'open' | 'closed' | 'finished' | 'cancelled',
  allowGuest: boolean,          // 默认 true
  waitlistEnabled: boolean,     // 默认 false
  lineupMode: 'off' | 'color' | 'color+position' | 'color+position+number',
  numberingEnabled?: boolean
}

// Signup（报名）
{
  _id: string,
  activityId: string,
  userId: string, // openid
  state: 'confirmed' | 'cancelled' | 'waiting', // waiting 仅当候补开启
  createdAt: number
}

// Lineup（阵容卡片，独立页展示）
{
  _id: string,
  activityId: string,
  published: boolean,
  assignments: [{ userId: string, side?: 'A'|'B', color?: 'dark'|'light'|'custom', position?: string, number?: string }]
}

// MatchStat（赛后数据，可选）
{
  _id: string,
  activityId: string,
  userId: string,
  goals?: number,
  assists?: number,
  rating?: number,
  mvp?: boolean
}

// 视图：UserSignupsByTime（冲突检查）
// 聚合 activityId, userId, startAt, endAt, teamId
规则：

总时长由系统计算：Σ(endAt-startAt)。

统计：球队榜单仅计入球队成员；外援默认不计入。

活动详情页不展示任何分队/阵容；阵容通过 /pages/lineup/view 独立卡片分享与通知进入。

4. 关键云函数（写入 /docs/API.md）
（略——已包含所有核心函数：createActivity、signUp、checkConflict、smartSuggestCreate 等）

5. 前端页面要点与 Copilot 指令
（包括 detail、success、create、manage、lineup/view、lineup/manage、me/home、me/stats 的 Prompt 示例）

6. 后端校验清单
（各云函数的 openid 校验、时间合法性、冲突检测、名额硬限制等）

7. Copilot 代码风格与验收标准
极简 UI；

明确的错误提示；

统计以出勤为主；

智能创建可顺延；

冲突硬拦截。

8. 开发顺序
生成目录与全局配置；

云函数；

核心页面；

智能创建；

管理页与阵容；

统计与导出。

9. Copilot Chat 常用指令
（见文件原文中详细命令示例）

10. 后续可选升级
场馆入驻、在线订场、评分系统、二维码核销等。


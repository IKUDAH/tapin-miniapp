# API.md

# API 接口文档

## 云函数列表

### 1. createActivity
- **描述**: 创建新的活动
- **请求方式**: POST
- **请求参数**:
  - title: string (活动标题)
  - startAt: number (活动开始时间，毫秒)
  - endAt: number (活动结束时间，毫秒)
  - venueId: string (场地ID，可选)
  - capacity: number (活动名额)
  - fee: object (费用信息，可选)
  - deadline: number (报名截止时间，毫秒，可选)
  - remark: string (备注，可选)
  - allowGuest: boolean (是否允许非成员报名，默认true)
  - waitlistEnabled: boolean (是否启用候补，默认false)
  - lineupMode: string (阵容模式)
  - numberingEnabled: boolean (是否启用编号，可选)

### 2. signUp
- **描述**: 用户报名活动
- **请求方式**: POST
- **请求参数**:
  - activityId: string (活动ID)
  - userId: string (用户ID)

### 3. cancelSignup
- **描述**: 用户取消报名
- **请求方式**: POST
- **请求参数**:
  - signupId: string (报名记录ID)

### 4. checkConflict
- **描述**: 检查活动时间冲突
- **请求方式**: POST
- **请求参数**:
  - userId: string (用户ID)
  - startAt: number (活动开始时间，毫秒)
  - endAt: number (活动结束时间，毫秒)

### 5. smartSuggestCreate
- **描述**: 智能创建活动建议
- **请求方式**: POST
- **请求参数**:
  - templateId: string (模板ID)

### 6. getActivity
- **描述**: 获取活动信息
- **请求方式**: GET
- **请求参数**:
  - activityId: string (活动ID)

### 7. listActivities
- **描述**: 列出所有活动
- **请求方式**: GET
- **请求参数**:
  - teamId: string (球队ID)

### 8. getStats
- **描述**: 获取统计数据
- **请求方式**: GET
- **请求参数**:
  - userId: string (用户ID)

### 9. publishLineup
- **描述**: 发布阵容
- **请求方式**: POST
- **请求参数**:
  - lineupId: string (阵容ID)

### 10. notify
- **描述**: 发送通知
- **请求方式**: POST
- **请求参数**:
  - userId: string (用户ID)
  - message: string (通知内容)

## 注意事项
- 所有请求需携带用户的 openid 进行身份验证。
- 时间参数需为未来的时间戳。
- 名额限制需在创建活动时进行校验。
# 积分目标管理系统 API 文档 v2.0

## 📋 项目概述

**积分目标管理系统** 是一个基于 Fastify + Prisma + SQLite 构建的现代化任务积分管理系统。用户可以创建任务、完成任务获得积分、设定目标并使用积分兑换目标。

### 🚀 核心功能
- ✅ 用户管理：创建用户、查询信息
- ✅ 目标管理：创建目标、查看进度、兑换奖励
- ✅ 任务管理：创建任务、完成任务、批量操作
- ✅ 积分系统：积分计算、历史记录、统计分析
- ✅ 智能筛选：未完成任务、可兑换目标筛选

---

## 🌐 基础信息

| 项目 | 值 |
|------|-----|
| **服务地址** | `http://localhost:3000` |
| **API版本** | v2.0 |
| **数据格式** | JSON |
| **字符编码** | UTF-8 |
| **技术栈** | Fastify + Prisma + SQLite |

---

## 📊 数据模型

### 👤 User (用户)
```json
{
  "id": 1,
  "user_id": "user123",
  "nickname": "张三",
  "created_at": "2024-01-01T00:00:00.000Z",
  "totalPoints": 150
}
```

### 🎯 Target (目标)
```json
{
  "id": 1,
  "name": "买一台新电脑",
  "description": "用于学习和编程的高性能电脑",
  "need_point": 100,
  "user_id": "user123",
  "is_redeemed": false,
  "created_at": "2024-01-01T00:00:00.000Z",
  "progress": {
    "percentage": 75,
    "currentPoints": 75,
    "requiredPoints": 100
  },
  "status": "进行中"
}
```

### ✅ Task (任务)
```json
{
  "id": 1,
  "name": "完成作业",
  "create_point": 10,
  "task_type": "study",
  "is_repeatable": false,
  "is_completed": false,
  "completed_at": null,
  "user_id": "user123",
  "created_at": "2024-01-01T00:00:00.000Z"
}
```

**任务类型说明**：
- `study` - 学习相关
- `sport` - 运动相关
- `work` - 工作相关
- `life` - 生活相关
- `other` - 其他类型

### 📝 UserTaskRecord (任务完成记录)
```json
{
  "id": 1,
  "user_id": "user123",
  "task_id": 1,
  "completed_at": "2024-01-01T00:00:00.000Z",
  "task": {
    "name": "完成作业",
    "create_point": 10
  }
}
```

### 💰 PointRecord (积分记录)
```json
{
  "id": 1,
  "user_id": "user123",
  "points": 10,
  "type": "earn",
  "related_id": 1,
  "description": "完成任务: 完成作业",
  "created_at": "2024-01-01T00:00:00.000Z"
}
```

---

## 🔌 API 接口详解

### 1️⃣ 用户管理

#### 1.1 创建用户
```http
POST /api/users
```

**请求体**：
```json
{
  "user_id": "user123",
  "nickname": "张三"
}
```

**响应示例**：
```json
{
  "success": true,
  "user": {
    "id": 1,
    "user_id": "user123",
    "nickname": "张三",
    "created_at": "2024-01-01T00:00:00.000Z"
  }
}
```

| 状态码 | 说明 |
|--------|------|
| 201 | 创建成功 |
| 400 | 用户已存在 |
| 500 | 服务器错误 |

#### 1.2 获取用户信息
```http
GET /api/users/:userId
```

**响应示例**：
```json
{
  "success": true,
  "user": {
    "id": 1,
    "user_id": "user123",
    "nickname": "张三",
    "totalPoints": 150,
    "created_at": "2024-01-01T00:00:00.000Z"
  }
}
```

---

### 2️⃣ 目标管理

#### 2.1 创建目标
```http
POST /api/targets
```

**请求体**：
```json
{
  "name": "买一台新电脑",
  "description": "用于学习和编程的高性能电脑",
  "need_point": 100,
  "user_id": "user123"
}
```

#### 2.2 获取目标列表
```http
GET /api/targets?user_id=user123
```

#### 2.3 获取目标详情
```http
GET /api/targets/:id
```

#### 2.4 🆕 获取目标进度
```http
GET /api/targets/:id/progress
```

**响应示例**：
```json
{
  "success": true,
  "target": {
    "id": 1,
    "name": "买一台新电脑",
    "need_point": 100,
    "currentPoints": 75,
    "progress": {
      "percentage": 75.0,
      "currentPoints": 75,
      "requiredPoints": 100
    },
    "canRedeem": false,
    "status": "进行中"
  }
}
```

#### 2.5 🆕 获取可兑换目标
```http
GET /api/targets/redeemable?user_id=user123
```

**响应示例**：
```json
{
  "success": true,
  "userPoints": 150,
  "redeemableTargets": [
    {
      "id": 1,
      "name": "买一本书",
      "need_point": 50,
      "progress": {
        "percentage": 100,
        "currentPoints": 150,
        "requiredPoints": 50
      },
      "canRedeem": true,
      "status": "可兑换"
    }
  ],
  "totalRedeemable": 1
}
```

---

### 3️⃣ 任务管理

#### 3.1 创建任务
```http
POST /api/tasks
```

**请求体**：
```json
[
  {
    "name": "完成作业",
    "create_point": 10,
    "task_type": "study",
    "is_repeatable": false,
    "user_id": "user123"
  },
  {
    "name": "跑步5公里",
    "create_point": 15,
    "task_type": "sport",
    "is_repeatable": true,
    "user_id": "user123"
  }
]
```

#### 3.2 获取任务列表
```http
GET /api/tasks?user_id=user123
```

#### 3.3 获取任务详情
```http
GET /api/tasks/:id
```

#### 3.4 🆕 获取未完成任务列表
```http
GET /api/tasks/pending?user_id=user123
```

**响应示例**：
```json
{
  "success": true,
  "tasks": [
    {
      "id": 1,
      "name": "完成作业",
      "create_point": 10,
      "task_type": "study",
      "is_repeatable": false,
      "is_completed": false,
      "user_id": "user123",
      "created_at": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

#### 3.5 🆕 删除任务
```http
DELETE /api/tasks/:id
```

**响应示例**：
```json
{
  "success": true,
  "message": "任务删除成功",
  "deletedTask": {
    "id": 1,
    "name": "完成作业"
  }
}
```

#### 3.6 🆕 批量完成任务
```http
POST /api/tasks/complete-batch
```

**请求体**：
```json
{
  "user_id": "user123",
  "task_ids": [1, 2, 3]
}
```

**响应示例**：
```json
{
  "success": true,
  "message": "成功完成 3 个任务",
  "completedTasks": [...],
  "totalEarnedPoints": 30
}
```

---

### 4️⃣ 任务完成记录

#### 4.1 记录任务完成
```http
POST /api/task-records
```

**请求体**：
```json
{
  "user_id": "user123",
  "task_id": 1
}
```

**响应示例**：
```json
{
  "success": true,
  "taskRecord": {
    "id": 1,
    "user_id": "user123",
    "task_id": 1,
    "completed_at": "2024-01-01T00:00:00.000Z"
  },
  "earned_points": 10
}
```

#### 4.2 获取任务完成记录
```http
GET /api/task-records?user_id=user123
```

---

### 5️⃣ 积分管理

#### 5.1 获取用户积分
```http
GET /api/points/:userId
```

**响应示例**：
```json
{
  "success": true,
  "points": 150
}
```

#### 5.2 获取积分历史
```http
GET /api/points/:userId/history
```

**响应示例**：
```json
{
  "success": true,
  "history": [
    {
      "id": 1,
      "user_id": "user123",
      "points": 10,
      "type": "earn",
      "description": "完成任务: 完成作业",
      "created_at": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

---

### 6️⃣ 目标兑换

#### 6.1 兑换目标
```http
POST /api/redeem
```

**请求体**：
```json
{
  "user_id": "user123",
  "target_id": 1
}
```

**响应示例**：
```json
{
  "success": true,
  "message": "成功兑换目标: 买一本书",
  "consumed_points": 50
}
```

---

### 7️⃣ 统计查询

#### 7.1 获取用户统计信息
```http
GET /api/stats/:userId
```

**响应示例**：
```json
{
  "success": true,
  "stats": {
    "totalPoints": 150,
    "totalEarnedPoints": 200,
    "totalConsumedPoints": 50,
    "totalTargets": 5,
    "redeemedTargets": 2,
    "completedTasks": 15
  }
}
```

---

## 📝 通用响应格式

### ✅ 成功响应
```json
{
  "success": true,
  "data": {}
}
```

### ❌ 错误响应
```json
{
  "error": "错误信息描述"
}
```

---

## 🎯 状态码说明

| 状态码 | 说明 | 示例场景 |
|--------|------|----------|
| 200 | 请求成功 | 获取数据、查询操作 |
| 201 | 创建成功 | 创建用户、任务、目标 |
| 400 | 请求参数错误 | 用户已存在、积分不足 |
| 404 | 资源不存在 | 用户/任务/目标不存在 |
| 500 | 服务器错误 | 数据库连接失败 |

---

## 🚀 使用示例

### 📈 完整业务流程

#### 1️⃣ 创建用户
```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "user001",
    "nickname": "张三"
  }'
```

#### 2️⃣ 创建目标
```bash
curl -X POST http://localhost:3000/api/targets \
  -H "Content-Type: application/json" \
  -d '{
    "name": "买一台新电脑",
    "description": "用于学习和编程的高性能电脑",
    "need_point": 100,
    "user_id": "user001"
  }'
```

#### 3️⃣ 创建任务
```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '[
    {
      "name": "完成作业",
      "create_point": 10,
      "task_type": "study",
      "is_repeatable": false,
      "user_id": "user001"
    },
    {
      "name": "跑步5公里",
      "create_point": 15,
      "task_type": "sport",
      "is_repeatable": true,
      "user_id": "user001"
    }
  ]'
```

#### 4️⃣ 查看未完成任务
```bash
curl "http://localhost:3000/api/tasks/pending?user_id=user001"
```

#### 5️⃣ 批量完成任务
```bash
curl -X POST http://localhost:3000/api/tasks/complete-batch \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "user001",
    "task_ids": [1, 2]
  }'
```

#### 6️⃣ 查看目标进度
```bash
curl "http://localhost:3000/api/targets/1/progress"
```

#### 7️⃣ 查看可兑换目标
```bash
curl "http://localhost:3000/api/targets/redeemable?user_id=user001"
```

#### 8️⃣ 兑换目标
```bash
curl -X POST http://localhost:3000/api/redeem \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "user001",
    "target_id": 1
  }'
```

#### 9️⃣ 查看统计信息
```bash
curl "http://localhost:3000/api/stats/user001"
```

---

## 📋 快速参考表

| 功能模块 | 接口数量 | 主要操作 |
|----------|----------|----------|
| 👤 用户管理 | 2 | 创建用户、获取信息 |
| 🎯 目标管理 | 5 | 创建、查询、进度、兑换列表 |
| ✅ 任务管理 | 6 | 创建、查询、完成、批量操作、删除 |
| 📝 完成记录 | 2 | 记录完成、查询记录 |
| 💰 积分管理 | 2 | 查询积分、历史记录 |
| 🎁 兑换功能 | 1 | 兑换目标 |
| 📊 统计查询 | 1 | 用户统计信息 |
| **总计** | **19** | **完整业务流程支持** |

---

## ⚠️ 注意事项

1. **唯一性约束**：`user_id` 为业务标识，需保证全局唯一性
2. **时间格式**：所有时间字段使用 ISO 8601 格式
3. **积分规则**：积分可为正数（获得）或负数（消费）
4. **任务重复**：`is_repeatable` 控制任务是否可重复完成
5. **目标兑换**：一旦兑换无法撤销，积分会立即扣除
6. **批量操作**：批量完成任务会自动跳过不存在或已完成的任务
7. **级联删除**：删除任务会同时删除相关的任务完成记录

---

## 🔗 相关链接

- **服务地址**：http://localhost:3000
- **项目地址**：/Users/raojiajun/Desktop/project/task-point
- **数据库**：SQLite (dev.db)
- **启动命令**：`npm start`

---

*📅 文档更新时间：2025-10-29*
*📝 文档版本：v2.0*
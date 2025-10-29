# Task-Point API 接口文档

## 项目简介

Task-Point 是一个基于 Fastify 和 Prisma 构建的任务和积分管理系统。用户可以创建任务、完成任务获得积分、设置目标并使用积分兑换目标。

## 基础信息

- **服务地址**: `http://localhost:3000`
- **API版本**: v1
- **数据格式**: JSON
- **字符编码**: UTF-8

## 通用响应格式

### 成功响应
```json
{
  "success": true,
  "data": {}
}
```

### 错误响应
```json
{
  "error": "错误信息"
}
```

## 数据模型

### User (用户)
```json
{
  "id": 1,
  "user_id": "user123",
  "nickname": "用户昵称",
  "created_at": "2024-01-01T00:00:00.000Z",
  "totalPoints": 100
}
```

### Target (目标)
```json
{
  "id": 1,
  "name": "目标名称",
  "description": "目标描述",
  "need_point": 50,
  "user_id": "user123",
  "is_redeemed": false,
  "created_at": "2024-01-01T00:00:00.000Z",
  "user": {
    "nickname": "用户昵称"
  }
}
```

### Task (任务)
```json
{
  "id": 1,
  "name": "任务名称",
  "create_point": 10,
  "task_type": "study",
  "is_repeatable": false,
  "is_completed": false,
  "completed_at": null,
  "user_id": "user123",
  "created_at": "2024-01-01T00:00:00.000Z",
  "user": {
    "nickname": "用户昵称"
  }
}
```

### UserTaskRecord (任务完成记录)
```json
{
  "id": 1,
  "user_id": "user123",
  "task_id": 1,
  "completed_at": "2024-01-01T00:00:00.000Z",
  "task": {
    "name": "任务名称",
    "create_point": 10
  }
}
```

### PointRecord (积分记录)
```json
{
  "id": 1,
  "user_id": "user123",
  "points": 10,
  "type": "earn",
  "related_id": 1,
  "description": "完成任务: 任务名称",
  "created_at": "2024-01-01T00:00:00.000Z"
}
```

## API 接口

### 1. 用户管理

#### 1.1 创建用户
- **接口**: `POST /api/users`
- **描述**: 创建新用户
- **请求参数**:
```json
{
  "user_id": "user123",
  "nickname": "用户昵称"
}
```
- **响应**:
  - `201`: 创建成功
  - `400`: 用户已存在
  - `500`: 服务器错误

#### 1.2 获取用户信息
- **接口**: `GET /api/users/:userId`
- **描述**: 获取用户信息及总积分
- **路径参数**: `userId` (用户ID)
- **响应**:
  - `200`: 查询成功
  - `404`: 用户不存在
  - `500`: 服务器错误

### 2. 目标管理

#### 2.1 创建目标
- **接口**: `POST /api/targets`
- **描述**: 创建新目标
- **请求参数**:
```json
{
  "name": "目标名称",
  "description": "目标描述（可选）",
  "need_point": 50,
  "user_id": "user123"
}
```
- **响应**:
  - `201`: 创建成功
  - `500`: 服务器错误

#### 2.2 获取目标列表
- **接口**: `GET /api/targets`
- **描述**: 获取目标列表，可按用户筛选
- **查询参数**: `user_id` (可选，用户ID)
- **响应**:
  - `200`: 查询成功
  - `500`: 服务器错误

#### 2.3 获取目标详情
- **接口**: `GET /api/targets/:id`
- **描述**: 获取指定目标的详细信息
- **路径参数**: `id` (目标ID)
- **响应**:
  - `200`: 查询成功
  - `404`: 目标不存在
  - `500`: 服务器错误

#### 2.4 获取目标进度 ⭐新增
- **接口**: `GET /api/targets/:id/progress`
- **描述**: 获取目标的完成进度和状态信息
- **路径参数**: `id` (目标ID)
- **响应**:
```json
{
  "success": true,
  "target": {
    "id": 1,
    "name": "目标名称",
    "need_point": 100,
    "currentPoints": 75,
    "progress": {
      "percentage": 75,
      "currentPoints": 75,
      "requiredPoints": 100
    },
    "canRedeem": false,
    "status": "进行中"
  }
}
```
  - `200`: 查询成功
  - `404`: 目标不存在
  - `500`: 服务器错误

#### 2.5 获取可兑换目标 ⭐新增
- **接口**: `GET /api/targets/redeemable`
- **描述**: 获取用户积分足够兑换的所有目标
- **查询参数**: `user_id` (必需，用户ID)
- **响应**:
```json
{
  "success": true,
  "userPoints": 150,
  "redeemableTargets": [
    {
      "id": 1,
      "name": "目标名称",
      "need_point": 100,
      "progress": {
        "percentage": 100,
        "currentPoints": 150,
        "requiredPoints": 100
      },
      "canRedeem": true,
      "status": "可兑换"
    }
  ],
  "totalRedeemable": 1
}
```
  - `200`: 查询成功
  - `400`: 用户ID是必需的
  - `500`: 服务器错误

### 3. 任务管理

#### 3.1 创建任务
- **接口**: `POST /api/tasks`
- **描述**: 批量创建任务
- **请求参数**:
```json
[
  {
    "name": "任务名称",
    "create_point": 10,
    "task_type": "study", // 可选: "study" | "sport" | "work" | "life" | "other"
    "is_repeatable": false, // 可选，默认false
    "user_id": "user123"
  }
]
```
- **响应**:
  - `201`: 创建成功
  - `500`: 服务器错误

#### 3.2 获取任务列表
- **接口**: `GET /api/tasks`
- **描述**: 获取任务列表，可按用户筛选
- **查询参数**: `user_id` (可选，用户ID)
- **响应**:
  - `200`: 查询成功
  - `500`: 服务器错误

#### 3.3 获取任务详情
- **接口**: `GET /api/tasks/:id`
- **描述**: 获取指定任务的详细信息
- **路径参数**: `id` (任务ID)
- **响应**:
  - `200`: 查询成功
  - `404`: 任务不存在
  - `500`: 服务器错误

#### 3.4 获取未完成任务列表 ⭐新增
- **接口**: `GET /api/tasks/pending`
- **描述**: 获取用户的所有未完成任务
- **查询参数**: `user_id` (必需，用户ID)
- **响应**:
```json
{
  "success": true,
  "tasks": [
    {
      "id": 1,
      "name": "任务名称",
      "create_point": 10,
      "task_type": "study",
      "is_completed": false,
      "user_id": "user123",
      "created_at": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```
  - `200`: 查询成功
  - `500`: 服务器错误

#### 3.5 删除任务 ⭐新增
- **接口**: `DELETE /api/tasks/:id`
- **描述**: 删除指定任务（同时删除相关的任务完成记录）
- **路径参数**: `id` (任务ID)
- **响应**:
```json
{
  "success": true,
  "message": "任务删除成功",
  "deletedTask": {
    "id": 1,
    "name": "任务名称"
  }
}
```
  - `200`: 删除成功
  - `404`: 任务不存在
  - `500`: 服务器错误

#### 3.6 批量完成任务 ⭐新增
- **接口**: `POST /api/tasks/complete-batch`
- **描述**: 批量完成多个任务，自动计算总积分
- **请求参数**:
```json
{
  "user_id": "user123",
  "task_ids": [1, 2, 3]
}
```
- **响应**:
```json
{
  "success": true,
  "message": "成功完成 3 个任务",
  "completedTasks": [...],
  "totalEarnedPoints": 30
}
```
  - `201`: 完成成功
  - `400`: 任务ID列表为空
  - `500`: 服务器错误

### 4. 任务完成记录

#### 4.1 记录任务完成
- **接口**: `POST /api/task-records`
- **描述**: 记录任务完成并自动增加积分
- **请求参数**:
```json
{
  "user_id": "user123",
  "task_id": 1
}
```
- **响应**:
  - `201`: 记录成功，返回获得的积分数
  - `404`: 任务不存在
  - `500`: 服务器错误

#### 4.2 获取任务完成记录
- **接口**: `GET /api/task-records`
- **描述**: 获取任务完成记录列表，可按用户筛选
- **查询参数**: `user_id` (可选，用户ID)
- **响应**:
  - `200`: 查询成功
  - `500`: 服务器错误

### 5. 积分管理

#### 5.1 获取用户积分
- **接口**: `GET /api/points/:userId`
- **描述**: 获取用户当前总积分
- **路径参数**: `userId` (用户ID)
- **响应**:
  - `200`: 查询成功
  - `500`: 服务器错误

#### 5.2 获取积分历史
- **接口**: `GET /api/points/:userId/history`
- **描述**: 获取用户积分变动历史
- **路径参数**: `userId` (用户ID)
- **响应**:
  - `200`: 查询成功
  - `500`: 服务器错误

### 6. 目标兑换

#### 6.1 兑换目标
- **接口**: `POST /api/redeem`
- **描述**: 使用积分兑换目标
- **请求参数**:
```json
{
  "user_id": "user123",
  "target_id": 1
}
```
- **响应**:
  - `200`: 兑换成功
  - `400`: 积分不足或目标已被兑换
  - `404`: 目标不存在
  - `500`: 服务器错误

### 7. 统计查询

#### 7.1 获取用户统计信息
- **接口**: `GET /api/stats/:userId`
- **描述**: 获取用户完整统计信息
- **路径参数**: `userId` (用户ID)
- **响应**:
```json
{
  "success": true,
  "stats": {
    "totalPoints": 100,
    "totalEarnedPoints": 150,
    "totalConsumedPoints": 50,
    "totalTargets": 5,
    "redeemedTargets": 2,
    "completedTasks": 10
  }
}
```
- `200`: 查询成功
- `500`: 服务器错误

## 错误码说明

| 状态码 | 说明 |
|--------|------|
| 200 | 请求成功 |
| 201 | 创建成功 |
| 400 | 请求参数错误或业务逻辑错误 |
| 404 | 资源不存在 |
| 500 | 服务器内部错误 |

## 使用示例

### 完整流程示例

1. **创建用户**
```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"user_id": "user001", "nickname": "张三"}'
```

2. **创建任务**
```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '[{"name": "完成作业", "create_point": 10, "user_id": "user001"}]'
```

3. **完成任务**
```bash
curl -X POST http://localhost:3000/api/task-records \
  -H "Content-Type: application/json" \
  -d '{"user_id": "user001", "task_id": 1}'
```

4. **创建目标**
```bash
curl -X POST http://localhost:3000/api/targets \
  -H "Content-Type: application/json" \
  -d '{"name": "买一本书", "need_point": 20, "user_id": "user001"}'
```

5. **兑换目标**
```bash
curl -X POST http://localhost:3000/api/redeem \
  -H "Content-Type: application/json" \
  -d '{"user_id": "user001", "target_id": 1}'
```

6. **查看统计**
```bash
curl http://localhost:3000/api/stats/user001
```

## 注意事项

1. 所有时间字段均使用 ISO 8601 格式
2. user_id 为业务标识，需保证唯一性
3. 积分可以是正数（获得）或负数（消费）
4. 目标一旦兑换无法撤销
5. 任务可以重复完成并获得积分
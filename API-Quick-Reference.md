# 积分管理系统 API 速查表

## 🚀 基础信息
- **服务地址**: `http://localhost:3000`
- **数据格式**: JSON

## 👤 用户管理
| 方法 | 接口 | 说明 |
|------|------|------|
| POST | `/api/users` | 创建用户 |
| GET | `/api/users/:userId` | 获取用户信息 |

## 🎯 目标管理
| 方法 | 接口 | 说明 |
|------|------|------|
| POST | `/api/targets` | 创建目标 |
| GET | `/api/targets` | 获取目标列表 |
| GET | `/api/targets/:id` | 获取目标详情 |
| GET | `/api/targets/:id/progress` | **🆕 获取目标进度** |
| GET | `/api/targets/redeemable` | **🆕 获取可兑换目标** |

## ✅ 任务管理
| 方法 | 接口 | 说明 |
|------|------|------|
| POST | `/api/tasks` | 创建任务 |
| GET | `/api/tasks` | 获取任务列表 |
| GET | `/api/tasks/:id` | 获取任务详情 |
| GET | `/api/tasks/pending` | **🆕 获取未完成任务** |
| DELETE | `/api/tasks/:id` | **🆕 删除任务** |
| POST | `/api/tasks/complete-batch` | **🆕 批量完成任务** |

## 📝 任务记录
| 方法 | 接口 | 说明 |
|------|------|------|
| POST | `/api/task-records` | 记录任务完成 |
| GET | `/api/task-records` | 获取任务记录 |

## 💰 积分管理
| 方法 | 接口 | 说明 |
|------|------|------|
| GET | `/api/points/:userId` | 获取用户积分 |
| GET | `/api/points/:userId/history` | 获取积分历史 |

## 🎁 兑换功能
| 方法 | 接口 | 说明 |
|------|------|------|
| POST | `/api/redeem` | 兑换目标 |

## 📊 统计查询
| 方法 | 接口 | 说明 |
|------|------|------|
| GET | `/api/stats/:userId` | 获取用户统计 |

---

## 📝 常用请求示例

### 创建用户
```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"user_id": "user001", "nickname": "张三"}'
```

### 创建目标
```bash
curl -X POST http://localhost:3000/api/targets \
  -H "Content-Type: application/json" \
  -d '{
    "name": "买电脑",
    "description": "学习用",
    "need_point": 100,
    "user_id": "user001"
  }'
```

### 创建任务
```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '[{
    "name": "完成作业",
    "create_point": 10,
    "task_type": "study",
    "is_repeatable": false,
    "user_id": "user001"
  }]'
```

### 批量完成任务
```bash
curl -X POST http://localhost:3000/api/tasks/complete-batch \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "user001",
    "task_ids": [1, 2, 3]
  }'
```

### 兑换目标
```bash
curl -X POST http://localhost:3000/api/redeem \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "user001",
    "target_id": 1
  }'
```

---

## 🔥 新增功能亮点

✨ **任务类型支持**: `study` | `sport` | `work` | `life` | `other`
✨ **重复任务设置**: `is_repeatable` 字段控制
✨ **目标描述**: 支持详细的目标描述信息
✨ **进度计算**: 实时计算目标完成百分比
✨ **智能筛选**: 自动筛选可兑换目标
✨ **批量操作**: 支持批量完成任务
✨ **状态管理**: 完整的任务状态跟踪

---
*📅 更新时间: 2025-10-29*
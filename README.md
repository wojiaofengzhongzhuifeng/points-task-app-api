# 任务积分管理系统

一个基于 Fastify + Prisma + SQLite 的任务积分管理系统，用于学习后端 API 开发。

## 功能特性

- 用户管理：创建用户、查询用户信息
- 目标管理：设定想要的目标和所需积分
- 任务管理：创建可重复完成的任务及对应积分
- 积分系统：完成任务获得积分，兑换目标消费积分
- 数据统计：查看用户的积分统计和任务完成情况

## 技术栈

- **后端框架**: Fastify
- **ORM**: Prisma
- **数据库**: SQLite（便于开发和部署）
- **Node.js**: 运行环境

## 项目结构

```
task-point/
├── src/
│   ├── db.js           # 数据库连接
│   └── server.js       # 主服务器文件和API路由
├── prisma/
│   ├── schema.prisma   # Prisma 数据模型定义
│   └── migrations/     # 数据库迁移文件
├── test.js            # API 功能测试脚本
├── .env               # 环境变量配置
└── README.md          # 项目说明文档
```

## 数据库设计

### 数据表结构

1. **users** - 用户表
   - `user_id`: 用户唯一标识
   - `nickname`: 用户昵称

2. **targets** - 目标表
   - `name`: 目标名称
   - `need_point`: 所需积分
   - `user_id`: 所属用户
   - `is_redeemed`: 是否已兑换

3. **tasks** - 任务表
   - `name`: 任务名称
   - `create_point`: 完成获得的积分
   - `user_id`: 所属用户

4. **user_task_records** - 任务完成记录表
   - `user_id`: 用户ID
   - `task_id`: 任务ID
   - `completed_at`: 完成时间

5. **point_records** - 积分变动记录表
   - `user_id`: 用户ID
   - `points`: 积分变动（正数获得，负数消费）
   - `type`: 类型（earn/consume）
   - `related_id`: 关联的任务或目标ID
   - `description`: 变动描述

6. **user_points** - 用户积分汇总表
   - `user_id`: 用户ID
   - `total_points`: 当前总积分

## 📚 API 接口文档

### 📖 文档索引

| 文档名称 | 说明 | 链接 |
|----------|------|------|
| 📋 **完整文档** | 详细的API接口文档（v2.0） | [API-Documentation-v2.md](./API-Documentation-v2.md) |
| 🌐 **HTML文档** | 可交互的网页版API文档 | [api-documentation.html](./api-documentation.html) |
| ⚡ **速查网页** | 快速查看接口的轻量版网页 | [api-quick.html](./api-quick.html) |
| ⚡ **速查表** | 快速参考，包含所有接口列表 | [API-Quick-Reference.md](./API-Quick-Reference.md) |
| 🔧 **OpenAPI规范** | 标准化API规范文件 | [openapi.yaml](./openapi.yaml) |
| 📄 **原始文档** | 基础版本文档 | [API-Documentation.md](./API-Documentation.md) |

### 🚀 快速体验

#### 1. 创建用户
```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"user_id": "user001", "nickname": "张三"}'
```

#### 2. 创建目标（支持描述）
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

#### 3. 创建任务（支持类型和重复设置）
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

#### 4. 批量完成任务
```bash
curl -X POST http://localhost:3000/api/tasks/complete-batch \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "user001",
    "task_ids": [1]
  }'
```

#### 5. 查看可兑换目标
```bash
curl "http://localhost:3000/api/targets/redeemable?user_id=user001"
```

### 🆕 v2.0 新增功能

- ✨ **任务类型**：支持 study/sport/work/life/other
- ✨ **重复任务**：可设置任务是否可重复完成
- ✨ **目标描述**：为目标添加详细描述
- ✨ **进度跟踪**：实时计算目标完成百分比
- ✨ **智能筛选**：自动筛选可兑换目标
- ✨ **批量操作**：支持批量完成任务
- ✨ **状态管理**：完整的任务状态跟踪
- ✨ **19个接口**：覆盖完整业务流程

### 📊 接口统计

| 模块 | 接口数量 | 主要功能 |
|------|----------|----------|
| 👤 用户管理 | 2 | 创建用户、获取信息 |
| 🎯 目标管理 | 5 | 创建、查询、进度、兑换列表 |
| ✅ 任务管理 | 6 | 创建、查询、完成、批量、删除 |
| 📝 完成记录 | 2 | 记录完成、查询记录 |
| 💰 积分管理 | 2 | 查询积分、历史记录 |
| 🎁 兑换功能 | 1 | 兑换目标 |
| 📊 统计查询 | 1 | 用户统计信息 |
| **总计** | **19** | **完整业务流程支持** |

## 快速开始

### 1. 安装依赖
```bash
npm install
```

### 2. 启动服务器
```bash
npm run dev
```
服务器将在 http://localhost:3000 启动

### 3. 运行测试
```bash
node test.js
```

### 4. 数据库管理
```bash
# 生成 Prisma 客户端
npm run db:generate

# 运行数据库迁移
npm run db:migrate

# 打开 Prisma Studio（数据库可视化工具）
npm run db:studio
```

## 测试用例说明

项目包含完整的功能测试脚本 `test.js`，演示了以下业务流程：

1. 创建用户
2. 设定目标（iPhone 15，需要5000积分）
3. 创建任务（运动1000积分，好好吃饭1500积分）
4. 完成任务获得积分
5. 查看积分和历史记录
6. 尝试兑换目标（积分不足时失败）
7. 完成更多任务获得足够积分
8. 成功兑换目标
9. 查看最终统计信息

测试运行后会输出详细的执行过程和结果，验证所有功能正常工作。

## 学习要点

这个项目涵盖了后端开发的核心概念：

1. **RESTful API 设计**
2. **数据库建模和关系设计**
3. **ORM 使用（Prisma）**
4. **业务逻辑处理**
5. **错误处理和数据验证**
6. **API 测试**

## 扩展建议

可以进一步扩展的功能：

1. 用户认证和授权
2. 任务分类和标签
3. 积分规则配置
4. 数据导入导出
5. Web 界面
6. 实时通知
7. 积分排行榜
8. 任务模板系统

## 许可证

MIT License
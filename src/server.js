const fastify = require('fastify')({ logger: true });
const prisma = require('./db');

// 用户管理接口
fastify.post('/api/users', async (request, reply) => {
  const { user_id, nickname } = request.body;

  try {
    // 检查用户是否已存在
    const existingUser = await prisma.user.findUnique({
      where: { user_id }
    });

    if (existingUser) {
      return reply.status(400).send({ error: '用户已存在' });
    }

    // 创建用户
    const user = await prisma.user.create({
      data: {
        user_id,
        nickname
      }
    });

  
    return reply.status(201).send({ success: true, user });
  } catch (error) {
    fastify.log.error(error);
    return reply.status(500).send({ error: '创建用户失败' });
  }
});

fastify.get('/api/users/:userId', async (request, reply) => {
  const { userId } = request.params;

  try {
    const user = await prisma.user.findUnique({
      where: { user_id: userId }
    });

    if (!user) {
      return reply.status(404).send({ error: '用户不存在' });
    }

    // 计算用户总积分
    const pointsData = await prisma.pointRecord.aggregate({
      where: { user_id: userId },
      _sum: {
        points: true
      }
    });

    const totalPoints = pointsData._sum.points || 0;

    return reply.send({ success: true, user: { ...user, totalPoints } });
  } catch (error) {
    fastify.log.error(error);
    return reply.status(500).send({ error: '获取用户信息失败' });
  }
});

// 目标管理接口
fastify.post('/api/targets', async (request, reply) => {
  const { name, description, need_point, user_id } = request.body;

  try {
    const target = await prisma.target.create({
      data: {
        name,
        description, // 可选字段
        need_point: parseInt(need_point),
        user_id
      }
    });

    return reply.status(201).send({ success: true, target });
  } catch (error) {
    fastify.log.error(error);
    return reply.status(500).send({ error: '创建目标失败' });
  }
});

fastify.get('/api/targets', async (request, reply) => {
  const { user_id } = request.query;

  try {
    const targets = await prisma.target.findMany({
      where: user_id ? { user_id } : {},
      include: {
        user: {
          select: {
            nickname: true
          }
        }
      }
    });

    return reply.send({ success: true, targets });
  } catch (error) {
    fastify.log.error(error);
    return reply.status(500).send({ error: '获取目标列表失败' });
  }
});

// 获取可兑换目标接口
fastify.get('/api/targets/redeemable', async (request, reply) => {
  const { user_id } = request.query;

  try {
    if (!user_id) {
      return reply.status(400).send({ error: '用户ID是必需的' });
    }

    // 获取用户当前总积分
    const pointsData = await prisma.pointRecord.aggregate({
      where: { user_id },
      _sum: {
        points: true
      }
    });

    const currentPoints = pointsData._sum.points || 0;

    // 获取用户所有未兑换的目标
    const allTargets = await prisma.target.findMany({
      where: {
        user_id: user_id,
        is_redeemed: false
      },
      include: {
        user: {
          select: {
            nickname: true
          }
        }
      },
      orderBy: {
        created_at: 'asc'
      }
    });

    // 过滤出积分足够的目标
    const redeemableTargets = allTargets.filter(target => currentPoints >= target.need_point);

    // 为每个目标添加进度信息
    const targetsWithProgress = redeemableTargets.map(target => {
      const progressPercentage = Math.min((currentPoints / target.need_point) * 100, 100);

      return {
        ...target,
        progress: {
          percentage: Math.round(progressPercentage * 100) / 100,
          currentPoints,
          requiredPoints: target.need_point
        },
        canRedeem: true,
        status: '可兑换'
      };
    });

    return reply.send({
      success: true,
      userPoints: currentPoints,
      redeemableTargets: targetsWithProgress,
      totalRedeemable: targetsWithProgress.length
    });
  } catch (error) {
    fastify.log.error(error);
    return reply.status(500).send({ error: '获取可兑换目标失败' });
  }
});

fastify.get('/api/targets/:id', async (request, reply) => {
  const { id } = request.params;

  try {
    const target = await prisma.target.findUnique({
      where: { id: parseInt(id) },
      include: {
        user: {
          select: {
            nickname: true
          }
        }
      }
    });

    if (!target) {
      return reply.status(404).send({ error: '目标不存在' });
    }

    return reply.send({ success: true, target });
  } catch (error) {
    fastify.log.error(error);
    return reply.status(500).send({ error: '获取目标信息失败' });
  }
});

// 目标进度查询接口
fastify.get('/api/targets/:id/progress', async (request, reply) => {
  const { id } = request.params;

  try {
    const targetId = parseInt(id);

    // 获取目标信息
    const target = await prisma.target.findUnique({
      where: { id: targetId },
      include: {
        user: {
          select: {
            nickname: true
          }
        }
      }
    });

    if (!target) {
      return reply.status(404).send({ error: '目标不存在' });
    }

    // 计算用户当前积分
    const pointsData = await prisma.pointRecord.aggregate({
      where: { user_id: target.user_id },
      _sum: {
        points: true
      }
    });

    const currentPoints = pointsData._sum.points || 0;
    const requiredPoints = target.need_point;
    const progressPercentage = Math.min((currentPoints / requiredPoints) * 100, 100);
    const canRedeem = currentPoints >= requiredPoints && !target.is_redeemed;

    return reply.send({
      success: true,
      target: {
        ...target,
        currentPoints,
        requiredPoints,
        progress: {
          percentage: Math.round(progressPercentage * 100) / 100, // 保留两位小数
          currentPoints,
          requiredPoints
        },
        canRedeem,
        status: target.is_redeemed ? '已兑换' : (canRedeem ? '可兑换' : '进行中')
      }
    });
  } catch (error) {
    fastify.log.error(error);
    return reply.status(500).send({ error: '获取目标进度失败' });
  }
});

// 任务管理接口
fastify.post('/api/tasks', async (request, reply) => {
  const tasks = request.body; // 接收数组格式的任务

  try {
    const createdTasks = [];

    for (const taskData of tasks) {
      const {
        name,
        create_point,
        user_id,
        task_type = 'other',  // 默认任务类型
        is_repeatable = false // 默认不可重复
      } = taskData;

      const task = await prisma.task.create({
        data: {
          name,
          create_point: parseInt(create_point),
          task_type,
          is_repeatable,
          user_id
        }
      });
      createdTasks.push(task);
    }

    return reply.status(201).send({ success: true, tasks: createdTasks });
  } catch (error) {
    fastify.log.error(error);
    return reply.status(500).send({ error: '创建任务失败' });
  }
});

fastify.get('/api/tasks', async (request, reply) => {
  const { user_id } = request.query;

  try {
    const tasks = await prisma.task.findMany({
      where: user_id ? { user_id } : {},
      include: {
        user: {
          select: {
            nickname: true
          }
        }
      }
    });

    return reply.send({ success: true, tasks });
  } catch (error) {
    fastify.log.error(error);
    return reply.status(500).send({ error: '获取任务列表失败' });
  }
});

fastify.get('/api/tasks/:id', async (request, reply) => {
  const { id } = request.params;

  try {
    const task = await prisma.task.findUnique({
      where: { id: parseInt(id) },
      include: {
        user: {
          select: {
            nickname: true
          }
        }
      }
    });

    if (!task) {
      return reply.status(404).send({ error: '任务不存在' });
    }

    return reply.send({ success: true, task });
  } catch (error) {
    fastify.log.error(error);
    return reply.status(500).send({ error: '获取任务信息失败' });
  }
});

// 获取未完成任务接口
fastify.get('/api/tasks/pending', async (request, reply) => {
  const { user_id } = request.query;

  try {
    const pendingTasks = await prisma.task.findMany({
      where: {
        user_id: user_id,
        is_completed: false
      },
      include: {
        user: {
          select: {
            nickname: true
          }
        }
      },
      orderBy: {
        created_at: 'desc'
      }
    });

    return reply.send({ success: true, tasks: pendingTasks });
  } catch (error) {
    fastify.log.error(error);
    return reply.status(500).send({ error: '获取未完成任务列表失败' });
  }
});

// 删除任务接口
fastify.delete('/api/tasks/:id', async (request, reply) => {
  const { id } = request.params;

  try {
    const taskId = parseInt(id);

    // 检查任务是否存在
    const existingTask = await prisma.task.findUnique({
      where: { id: taskId }
    });

    if (!existingTask) {
      return reply.status(404).send({ error: '任务不存在' });
    }

    // 删除任务（相关的任务完成记录会通过级联删除自动删除）
    await prisma.task.delete({
      where: { id: taskId }
    });

    return reply.send({
      success: true,
      message: '任务删除成功',
      deletedTask: existingTask
    });
  } catch (error) {
    fastify.log.error(error);
    return reply.status(500).send({ error: '删除任务失败' });
  }
});

// 任务完成记录接口
fastify.post('/api/task-records', async (request, reply) => {
  const { user_id, task_id } = request.body;

  try {
    // 检查任务是否存在
    const task = await prisma.task.findUnique({
      where: { id: parseInt(task_id) }
    });

    if (!task) {
      return reply.status(404).send({ error: '任务不存在' });
    }

    // 记录任务完成
    const taskRecord = await prisma.userTaskRecord.create({
      data: {
        user_id,
        task_id: parseInt(task_id)
      }
    });

    // 获得积分
    await prisma.pointRecord.create({
      data: {
        user_id,
        points: task.create_point,
        type: 'earn',
        related_id: task.id,
        description: `完成任务: ${task.name}`
      }
    });

  
    return reply.status(201).send({ success: true, taskRecord, earned_points: task.create_point });
  } catch (error) {
    fastify.log.error(error);
    return reply.status(500).send({ error: '记录任务完成失败' });
  }
});

fastify.get('/api/task-records', async (request, reply) => {
  const { user_id } = request.query;

  try {
    const taskRecords = await prisma.userTaskRecord.findMany({
      where: user_id ? { user_id } : {},
      include: {
        task: {
          select: {
            name: true,
            create_point: true
          }
        }
      },
      orderBy: {
        completed_at: 'desc'
      }
    });

    return reply.send({ success: true, taskRecords });
  } catch (error) {
    fastify.log.error(error);
    return reply.status(500).send({ error: '获取任务记录失败' });
  }
});

// 批量完成任务接口
fastify.post('/api/tasks/complete-batch', async (request, reply) => {
  const { user_id, task_ids } = request.body;

  try {
    if (!Array.isArray(task_ids) || task_ids.length === 0) {
      return reply.status(400).send({ error: '任务ID列表不能为空' });
    }

    const completedTasks = [];
    let totalEarnedPoints = 0;

    // 遍历每个任务ID，完成对应的任务
    for (const taskId of task_ids) {
      // 检查任务是否存在且属于该用户
      const task = await prisma.task.findFirst({
        where: {
          id: parseInt(taskId),
          user_id: user_id,
          is_completed: false // 只能完成未完成的任务
        }
      });

      if (!task) {
        continue; // 跳过不存在或已完成的任务
      }

      // 检查是否为重复任务或首次完成
      const existingRecord = await prisma.userTaskRecord.findFirst({
        where: {
          user_id: user_id,
          task_id: task.id
        }
      });

      // 如果不是重复任务且已经完成过，跳过
      if (!task.is_repeatable && existingRecord) {
        continue;
      }

      // 记录任务完成
      const taskRecord = await prisma.userTaskRecord.create({
        data: {
          user_id,
          task_id: task.id
        }
      });

      // 获得积分
      await prisma.pointRecord.create({
        data: {
          user_id,
          points: task.create_point,
          type: 'earn',
          related_id: task.id,
          description: `完成任务: ${task.name}`
        }
      });

      // 更新任务状态
      await prisma.task.update({
        where: { id: task.id },
        data: {
          is_completed: true,
          completed_at: new Date()
        }
      });

      completedTasks.push({
        task,
        taskRecord,
        earnedPoints: task.create_point
      });

      totalEarnedPoints += task.create_point;
    }

    return reply.status(201).send({
      success: true,
      message: `成功完成 ${completedTasks.length} 个任务`,
      completedTasks,
      totalEarnedPoints
    });
  } catch (error) {
    fastify.log.error(error);
    return reply.status(500).send({ error: '批量完成任务失败' });
  }
});

// 积分管理接口
fastify.get('/api/points/:userId', async (request, reply) => {
  const { userId } = request.params;

  try {
    // 计算用户总积分
    const pointsData = await prisma.pointRecord.aggregate({
      where: { user_id: userId },
      _sum: {
        points: true
      }
    });

    const totalPoints = pointsData._sum.points || 0;

    return reply.send({ success: true, points: totalPoints });
  } catch (error) {
    fastify.log.error(error);
    return reply.status(500).send({ error: '获取用户积分失败' });
  }
});

fastify.get('/api/points/:userId/history', async (request, reply) => {
  const { userId } = request.params;

  try {
    const pointHistory = await prisma.pointRecord.findMany({
      where: { user_id: userId },
      orderBy: {
        created_at: 'desc'
      }
    });

    return reply.send({ success: true, history: pointHistory });
  } catch (error) {
    fastify.log.error(error);
    return reply.status(500).send({ error: '获取积分历史失败' });
  }
});

// 目标兑换接口
fastify.post('/api/redeem', async (request, reply) => {
  const { user_id, target_id } = request.body;

  try {
    // 检查目标是否存在且未被兑换
    const target = await prisma.target.findUnique({
      where: { id: parseInt(target_id) }
    });

    if (!target) {
      return reply.status(404).send({ error: '目标不存在' });
    }

    if (target.is_redeemed) {
      return reply.status(400).send({ error: '目标已被兑换' });
    }

    // 检查用户积分是否足够
    const pointsData = await prisma.pointRecord.aggregate({
      where: { user_id },
      _sum: {
        points: true
      }
    });

    const currentPoints = pointsData._sum.points || 0;

    if (currentPoints < target.need_point) {
      return reply.status(400).send({ error: '积分不足' });
    }

    // 记录积分消费
    await prisma.pointRecord.create({
      data: {
        user_id,
        points: -target.need_point,
        type: 'consume',
        related_id: target.id,
        description: `兑换目标: ${target.name}`
      }
    });

    // 标记目标为已兑换
    await prisma.target.update({
      where: { id: parseInt(target_id) },
      data: {
        is_redeemed: true
      }
    });

    return reply.send({
      success: true,
      message: `成功兑换目标: ${target.name}`,
      consumed_points: target.need_point
    });
  } catch (error) {
    fastify.log.error(error);
    return reply.status(500).send({ error: '兑换目标失败' });
  }
});

// 统计查询接口
fastify.get('/api/stats/:userId', async (request, reply) => {
  const { userId } = request.params;

  try {
    // 用户总积分
    const pointsData = await prisma.pointRecord.aggregate({
      where: { user_id: userId },
      _sum: {
        points: true
      }
    });

    const totalPoints = pointsData._sum.points || 0;

    // 任务完成统计
    const taskStats = await prisma.userTaskRecord.groupBy({
      by: ['task_id'],
      where: { user_id: userId },
      _count: {
        task_id: true
      }
    });

    // 目标统计
    const targets = await prisma.target.findMany({
      where: { user_id: userId }
    });

    const totalTargets = targets.length;
    const redeemedTargets = targets.filter(t => t.is_redeemed).length;

    // 积分获得统计
    const earnedPoints = await prisma.pointRecord.aggregate({
      where: {
        user_id: userId,
        type: 'earn'
      },
      _sum: {
        points: true
      }
    });

    // 积分消费统计
    const consumedPoints = await prisma.pointRecord.aggregate({
      where: {
        user_id: userId,
        type: 'consume'
      },
      _sum: {
        points: true
      }
    });

    return reply.send({
      success: true,
      stats: {
        totalPoints: totalPoints,
        totalEarnedPoints: earnedPoints._sum.points || 0,
        totalConsumedPoints: Math.abs(consumedPoints._sum.points || 0),
        totalTargets,
        redeemedTargets,
        completedTasks: taskStats.length
      }
    });
  } catch (error) {
    fastify.log.error(error);
    return reply.status(500).send({ error: '获取统计信息失败' });
  }
});

// 启动服务器
const start = async () => {
  try {
    await fastify.listen({ port: 3000 });
    console.log('🚀 服务器运行在 http://localhost:3000');
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
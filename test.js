const http = require('http');

// 简单的 HTTP 客户端函数
function makeRequest(options, data = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => {
        body += chunk;
      });
      res.on('end', () => {
        try {
          const response = JSON.parse(body);
          resolve({ status: res.statusCode, data: response });
        } catch (e) {
          resolve({ status: res.statusCode, data: body });
        }
      });
    });

    req.on('error', (err) => {
      reject(err);
    });

    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
}

async function testAPI() {
  console.log('🧪 开始测试任务积分管理系统...\n');

  try {
    // 1. 创建用户
    console.log('1. 创建用户');
    const userResponse = await makeRequest({
      hostname: 'localhost',
      port: 3000,
      path: '/api/users',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, {
      user_id: 'user001',
      nickname: '测试用户'
    });
    console.log('用户创建结果:', userResponse.status, userResponse.data);

    // 2. 创建目标
    console.log('\n2. 创建目标');
    const targetResponse = await makeRequest({
      hostname: 'localhost',
      port: 3000,
      path: '/api/targets',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, {
      name: 'iPhone 15',
      need_point: 5000,
      user_id: 'user001'
    });
    console.log('目标创建结果:', targetResponse.status, targetResponse.data);

    // 3. 创建任务
    console.log('\n3. 创建任务');
    const tasksResponse = await makeRequest({
      hostname: 'localhost',
      port: 3000,
      path: '/api/tasks',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, [
      { name: '运动', create_point: 1000, user_id: 'user001' },
      { name: '好好吃饭', create_point: 1500, user_id: 'user001' }
    ]);
    console.log('任务创建结果:', tasksResponse.status, tasksResponse.data);

    // 4. 完成任务（2次运动，1次好好吃饭）
    console.log('\n4. 完成任务');
    const tasks = tasksResponse.data.tasks;

    // 完成2次运动
    for (let i = 0; i < 2; i++) {
      const task1Response = await makeRequest({
        hostname: 'localhost',
        port: 3000,
        path: '/api/task-records',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      }, {
        user_id: 'user001',
        task_id: tasks[0].id
      });
      console.log(`第${i + 1}次运动完成结果:`, task1Response.status, task1Response.data);
    }

    // 完成1次好好吃饭
    const task2Response = await makeRequest({
      hostname: 'localhost',
      port: 3000,
      path: '/api/task-records',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, {
      user_id: 'user001',
      task_id: tasks[1].id
    });
    console.log('好好吃饭完成结果:', task2Response.status, task2Response.data);

    // 5. 查看用户积分
    console.log('\n5. 查看用户积分');
    const pointsResponse = await makeRequest({
      hostname: 'localhost',
      port: 3000,
      path: '/api/points/user001',
      method: 'GET'
    });
    console.log('用户积分:', pointsResponse.status, pointsResponse.data);

    // 6. 查看积分历史
    console.log('\n6. 查看积分历史');
    const historyResponse = await makeRequest({
      hostname: 'localhost',
      port: 3000,
      path: '/api/points/user001/history',
      method: 'GET'
    });
    console.log('积分历史:', historyResponse.status, historyResponse.data);

    // 7. 尝试兑换目标（积分应该够：2*1000 + 1*1500 = 3500，但需要5000，不够）
    console.log('\n7. 尝试兑换目标（积分不足的情况）');
    const redeemResponse = await makeRequest({
      hostname: 'localhost',
      port: 3000,
      path: '/api/redeem',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, {
      user_id: 'user001',
      target_id: targetResponse.data.target.id
    });
    console.log('兑换结果:', redeemResponse.status, redeemResponse.data);

    // 8. 再完成几次任务来获得足够积分
    console.log('\n8. 完成更多任务获得足够积分');
    for (let i = 0; i < 2; i++) {
      const additionalTaskResponse = await makeRequest({
        hostname: 'localhost',
        port: 3000,
        path: '/api/task-records',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      }, {
        user_id: 'user001',
        task_id: tasks[1].id // 再完成2次好好吃饭，每次1500分
      });
      console.log(`额外第${i + 1}次好好吃饭完成结果:`, additionalTaskResponse.status, additionalTaskResponse.data);
    }

    // 9. 再次查看积分
    console.log('\n9. 查看更新后的积分');
    const updatedPointsResponse = await makeRequest({
      hostname: 'localhost',
      port: 3000,
      path: '/api/points/user001',
      method: 'GET'
    });
    console.log('更新后的积分:', updatedPointsResponse.status, updatedPointsResponse.data);

    // 10. 再次尝试兑换目标
    console.log('\n10. 再次尝试兑换目标（积分充足的情况）');
    const finalRedeemResponse = await makeRequest({
      hostname: 'localhost',
      port: 3000,
      path: '/api/redeem',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, {
      user_id: 'user001',
      target_id: targetResponse.data.target.id
    });
    console.log('最终兑换结果:', finalRedeemResponse.status, finalRedeemResponse.data);

    // 11. 查看最终积分
    console.log('\n11. 查看最终积分');
    const finalPointsResponse = await makeRequest({
      hostname: 'localhost',
      port: 3000,
      path: '/api/points/user001',
      method: 'GET'
    });
    console.log('最终积分:', finalPointsResponse.status, finalPointsResponse.data);

    // 12. 查看统计信息
    console.log('\n12. 查看统计信息');
    const statsResponse = await makeRequest({
      hostname: 'localhost',
      port: 3000,
      path: '/api/stats/user001',
      method: 'GET'
    });
    console.log('统计信息:', statsResponse.status, statsResponse.data);

    console.log('\n✅ 所有测试完成！');

  } catch (error) {
    console.error('❌ 测试过程中出现错误:', error);
  }
}

// 运行测试
testAPI();
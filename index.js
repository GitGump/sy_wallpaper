const express = require('express');
const cron = require('node-cron');
const dotenv = require('dotenv');
const path = require('path');
const { generateWallpaper } = require('./src/wallpaperGenerator');
const { publishToXiaohongshu } = require('./src/xiaohongshuPublisher');

// 加载环境变量
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// 静态文件服务
app.use(express.static('public'));

// 健康检查路由
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 手动触发壁纸生成和发布
app.get('/generate-and-publish', async (req, res) => {
  try {
    console.log('手动触发壁纸生成和发布');
    const wallpaperPath = await generateWallpaper();
    console.log('壁纸生成成功:', wallpaperPath);
    const publishResult = await publishToXiaohongshu(wallpaperPath);
    console.log('小红书发布成功:', publishResult);
    res.json({ success: true, wallpaperPath, publishResult });
  } catch (error) {
    console.error('手动触发失败:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 定时任务：每天指定时间生成并发布壁纸
const scheduleTime = process.env.SCHEDULE_TIME || '0 9 * * *'; // 默认每天9点
cron.schedule(scheduleTime, async () => {
  console.log('定时任务触发:', new Date().toISOString());
  try {
    const wallpaperPath = await generateWallpaper();
    console.log('壁纸生成成功:', wallpaperPath);
    const publishResult = await publishToXiaohongshu(wallpaperPath);
    console.log('小红书发布成功:', publishResult);
  } catch (error) {
    console.error('定时任务失败:', error);
    // 这里可以添加错误通知逻辑
  }
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`服务器运行在 http://localhost:${PORT}`);
  console.log(`定时任务设置为: ${scheduleTime}`);
});

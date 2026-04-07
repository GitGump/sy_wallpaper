const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');

// 小红书发布功能
async function publishToXiaohongshu(wallpaperPath) {
  let browser = null;
  try {
    // 启动浏览器
    browser = await puppeteer.launch({
      headless: process.env.NODE_ENV === 'production',
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    
    const page = await browser.newPage();
    
    // 登录小红书（这里需要手动登录或使用cookie）
    await page.goto('https://www.xiaohongshu.com');
    
    // 等待用户登录（实际项目中可以使用cookie自动登录）
    console.log('请在浏览器中登录小红书...');
    await page.waitForNavigation({ waitUntil: 'networkidle0', timeout: 60000 });
    
    // 点击发布按钮
    await page.click('button[aria-label="发布"]');
    
    // 上传图片
    const uploadInput = await page.waitForSelector('input[type="file"]');
    await uploadInput.uploadFile(wallpaperPath);
    
    // 等待图片上传完成
    await page.waitForTimeout(5000);
    
    // 填写标题
    const titleInput = await page.waitForSelector('input[placeholder="添加标题"]');
    const title = generateTitle();
    await titleInput.type(title);
    
    // 填写描述
    const descriptionInput = await page.waitForSelector('textarea[placeholder="添加描述"]');
    const description = generateDescription();
    await descriptionInput.type(description);
    
    // 添加话题标签
    const tags = generateTags();
    for (const tag of tags) {
      await descriptionInput.type(` ${tag}`);
      await page.waitForTimeout(500);
    }
    
    // 点击发布按钮
    await page.click('button[type="submit"]');
    
    // 等待发布完成
    await page.waitForNavigation({ waitUntil: 'networkidle0', timeout: 60000 });
    
    console.log('小红书发布成功');
    return { success: true, title, description, tags };
  } catch (error) {
    console.error('小红书发布失败:', error);
    throw error;
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

// 生成标题
function generateTitle() {
  const titles = [
    '每日自然治愈壁纸分享',
    '今日份自然美景壁纸',
    '自然治愈系壁纸推荐',
    'iPhone壁纸 | 自然之美',
    '治愈系壁纸分享' 
  ];
  return titles[Math.floor(Math.random() * titles.length)];
}

// 生成描述
function generateDescription() {
  const descriptions = [
    '分享今日份自然治愈壁纸，希望给你带来好心情！',
    '大自然的美丽总是能治愈我们的心灵，希望这张壁纸能给你带来平静。',
    '每日一张自然壁纸，让你的手机屏幕充满生机与活力。',
    '自然之美，治愈心灵。今日份壁纸请查收！',
    '用自然的力量治愈每一天，这张壁纸送给你。'
  ];
  return descriptions[Math.floor(Math.random() * descriptions.length)];
}

// 生成话题标签
function generateTags() {
  const allTags = [
    '#自然壁纸',
    '#治愈系壁纸',
    '#iPhone壁纸',
    '#每日壁纸',
    '#自然美景',
    '#壁纸分享',
    '#手机壁纸',
    '#自然治愈'
  ];
  // 随机选择3-5个标签
  const tagCount = Math.floor(Math.random() * 3) + 3;
  const shuffledTags = allTags.sort(() => 0.5 - Math.random());
  return shuffledTags.slice(0, tagCount);
}

module.exports = {
  publishToXiaohongshu
};

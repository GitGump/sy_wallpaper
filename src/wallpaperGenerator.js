const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

// 确保输出目录存在
const outputDir = path.join(__dirname, '../public/wallpapers');
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

// 自然治愈风格的主题
const natureThemes = [
  '森林',
  '海洋',
  '花卉',
  '日出',
  '日落',
  '山脉',
  '湖泊',
  '星空'
];

// 生成壁纸
async function generateWallpaper() {
  try {
    // 随机选择主题
    const theme = natureThemes[Math.floor(Math.random() * natureThemes.length)];
    
    // 生成壁纸（这里使用API生成，实际项目中可以替换为其他方式）
    const apiUrl = getNatureWallpaperUrl(theme);
    
    // 获取Unsplash API响应
    const apiResponse = await fetch(apiUrl);
    const apiData = await apiResponse.json();
    const wallpaperUrl = apiData.urls.regular;
    
    // 下载图片
    const response = await fetch(wallpaperUrl);
    const buffer = await response.arrayBuffer();
    
    // 处理图片：调整尺寸为iPhone 16/17系列规格（9:16比例）
    const width = 1170; // iPhone 16 width
    const height = 2532; // iPhone 16 height
    
    // 生成文件名
    const fileName = `wallpaper_${Date.now()}.jpg`;
    const outputPath = path.join(outputDir, fileName);
    
    // 处理图片
    await sharp(Buffer.from(buffer))
      .resize(width, height, {
        fit: sharp.fit.cover,
        position: sharp.strategy.entropy
      })
      .jpeg({ quality: 90 })
      .composite([{
        input: Buffer.from(`<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
          <text x="${width - 100}" y="${height - 50}" font-family="Arial" font-size="24" fill="rgba(255,255,255,0.7)">每日壁纸</text>
        </svg>`),
        gravity: 'southeast'
      }])
      .toFile(outputPath);
    
    console.log(`壁纸生成成功: ${outputPath}`);
    return outputPath;
  } catch (error) {
    console.error('壁纸生成失败:', error);
    throw error;
  }
}

// 获取自然壁纸URL（使用Unsplash API）
function getNatureWallpaperUrl(theme) {
  const unsplashApiKey = process.env.UNSPLASH_API_KEY || 'YOUR_UNSPLASH_API_KEY';
  const query = encodeURIComponent(theme);
  return `https://api.unsplash.com/photos/random?query=${query}&orientation=portrait&client_id=${unsplashApiKey}`;
}

module.exports = {
  generateWallpaper
};

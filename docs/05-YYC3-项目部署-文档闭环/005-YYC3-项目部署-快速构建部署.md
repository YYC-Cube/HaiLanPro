# ⚡ 快速构建和部署指南

> 5 分钟完成从构建到部署的完整流程

## 🎯 前提条件

```bash
# 确认环境
node --version    # 应该 >= 18.x
pnpm --version    # 应该 >= 8.x

# 确认依赖已安装
ls node_modules   # 应该有很多文件夹

# 如果没有安装，运行：
pnpm install
```

## 🚀 快速构建流程

### 第一步：清理和准备

```bash
# 清理旧构建
rm -rf dist

# 清理 Vite 缓存（可选，如果构建有问题）
rm -rf node_modules/.vite
```

### 第二步：执行构建

```bash
# 运行生产构建
pnpm run build
```

**预期输出**:
```
vite v6.3.5 building for production...
✓ 1234 modules transformed.
dist/index.html                    1.23 kB │ gzip:  0.56 kB
dist/assets/css/index-abc123.css  45.67 kB │ gzip: 12.34 kB
dist/assets/js/vendor-react-xyz.js  234 kB │ gzip:  78.90 kB
dist/assets/js/index-def456.js     567 kB │ gzip: 123.45 kB
✓ built in 45.67s
```

### 第三步：验证构建

```bash
# 快速检查
ls -lh dist/

# 应该看到：
# - index.html
# - manifest.json
# - sw.js
# - offline.html
# - assets/ 目录

# 检查构建大小
du -sh dist/
# 应该在 2-10MB 之间
```

### 第四步：本地预览

```bash
# 启动预览服务器
pnpm preview
```

在浏览器中打开 `http://localhost:4173`，测试：
- ✅ 页面加载正常
- ✅ 导航工作正常
- ✅ 样式显示正确
- ✅ 功能运行正常

按 `Ctrl+C` 停止预览服务器。

## 📦 部署到 Figma Sites

### 方式一：通过 Figma 界面（推荐）

1. **准备文件**
   ```bash
   cd dist
   ```

2. **在 Figma 中部署**
   - 打开你的 Figma 项目
   - 点击右上角的 "Publish"
   - 选择 "Figma Sites"
   - 上传 `dist/` 文件夹中的所有文件

3. **获取 URL**
   - Figma 会生成一个 URL
   - 格式如：`https://your-project.figma.site`

4. **验证部署**
   - 访问生成的 URL
   - 测试所有功能
   - 检查 PWA 功能

### 方式二：手动打包上传

```bash
# 创建部署包
cd dist
zip -r hailan-prod-$(date +%Y%m%d).zip .
cd ..

# 上传 hailan-prod-YYYYMMDD.zip 到 Figma Sites
```

## ✅ 部署后验证

访问你的部署 URL，检查：

```bash
# 使用 curl 检查
curl -I https://your-project.figma.site

# 应该返回 200 OK
```

### 关键检查项

- [ ] 页面正常加载 (200 状态码)
- [ ] Service Worker 注册成功
  ```javascript
  // 在浏览器控制台运行
  navigator.serviceWorker.getRegistration()
  ```
- [ ] Manifest 可访问
  ```
  访问: https://your-project.figma.site/manifest.json
  ```
- [ ] 离线模式工作
  - 打开页面
  - 断开网络
  - 刷新页面
  - 应该显示离线页面或缓存内容

## 📊 Lighthouse 性能测试

```bash
# 测试生产环境性能
npx lighthouse https://your-project.figma.site --view

# 或者测试本地预览
npx lighthouse http://localhost:4173 --view
```

**目标分数**: 全部 > 90 ✅

## 🔧 常见问题快速修复

### 问题 1: 构建失败 - 找不到模块

```bash
# 重新安装依赖
rm -rf node_modules
pnpm install
pnpm run build
```

### 问题 2: 构建成功但白屏

```bash
# 检查浏览器控制台
# 通常是路径问题，确认 vite.config.ts 中：
# base: './'  （相对路径）
```

### 问题 3: Service Worker 注册失败

```bash
# 清除浏览器缓存
# Chrome: Ctrl+Shift+Delete
# 或在开发工具 > Application > Clear storage
```

### 问题 4: 样式不正确

```bash
# 确认 CSS 文件已正确引用
grep "\.css" dist/index.html

# 应该看到类似：
# <link rel="stylesheet" href="./assets/css/index-xxxxx.css">
```

## 🎯 一键构建和验证

创建快捷脚本：

```bash
# 创建 build-and-verify.sh
cat > build-and-verify.sh << 'EOF'
#!/bin/bash
echo "🧹 清理旧构建..."
rm -rf dist

echo "🏗️  开始构建..."
pnpm run build

echo "✅ 验证构建..."
if [ -f "dist/index.html" ]; then
    echo "✅ index.html 存在"
else
    echo "❌ index.html 不存在"
    exit 1
fi

echo "📊 构建大小:"
du -sh dist/

echo "🚀 启动预览服务器..."
echo "访问: http://localhost:4173"
pnpm preview
EOF

# 添加执行权限
chmod +x build-and-verify.sh

# 运行
./build-and-verify.sh
```

## 📝 部署记录

记录每次部署：

```bash
# 创建部署日志
echo "$(date): Deployed version $(git describe --tags) to production" >> deployment.log
```

## 🔄 更新流程

当需要更新时：

```bash
# 1. 拉取最新代码
git pull origin main

# 2. 安装新依赖（如果有）
pnpm install

# 3. 运行测试
pnpm test

# 4. 构建
pnpm run build

# 5. 预览
pnpm preview

# 6. 部署到 Figma Sites
# （重复上述部署步骤）
```

## 🎉 成功！

如果所有步骤都成功：

```
✅ 构建完成
✅ 本地预览正常
✅ 部署到 Figma Sites
✅ 生产环境验证通过
```

**你的应用现在已经在线！** 🎊

## 📚 相关文档

- [完整部署指南](./docs/DEPLOYMENT_GUIDE.md)
- [构建前检查清单](./PRE_BUILD_CHECKLIST.md)
- [构建就绪报告](./BUILD_READY_REPORT.md)
- [故障排除指南](./QUICK_FIX_GUIDE.md)

## 💡 提示

- **首次构建**: 可能需要 3-5 分钟
- **后续构建**: 通常 1-2 分钟
- **缓存**: Vite 会缓存未更改的模块
- **增量构建**: 只重新构建更改的文件

## 🆘 需要帮助？

如果遇到问题：

1. **检查日志**: 仔细阅读构建错误信息
2. **查看文档**: 参考 [QUICK_FIX_GUIDE.md](./QUICK_FIX_GUIDE.md)
3. **运行测试**: `pnpm test` 检查代码问题
4. **清理重试**: 删除 `dist` 和 `node_modules/.vite` 后重新构建

---

**版本**: v0.0.1  
**更新日期**: 2026-03-02  
**状态**: ✅ 生产就绪

**Happy Deploying!** 🚀

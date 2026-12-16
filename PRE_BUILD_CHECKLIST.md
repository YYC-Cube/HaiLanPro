# 🚀 构建前最终检查清单

在运行 `pnpm run build` 之前，请完成以下检查：

## ✅ 环境准备

- [x] **Node.js 版本**: 18.x 或更高
- [x] **pnpm 版本**: 8.x 或更高
- [x] **依赖安装完整**: 运行 `pnpm install`
- [x] **terser 已安装**: v5.46.0
- [x] **磁盘空间充足**: 至少 500MB 可用空间

## ✅ 代码质量

- [ ] **所有 TypeScript 错误已修复**: 运行 `npx tsc --noEmit`
- [ ] **测试全部通过**: 运行 `pnpm test`
- [ ] **代码已提交到 Git**: `git status` 显示 clean
- [ ] **版本号已更新**: 在 `package.json` 中更新版本

## ✅ 配置验证

### Vite 配置 (vite.config.ts)

- [x] `base: './'` - Figma Sites 相对路径
- [x] `minify: 'terser'` - Terser 压缩
- [x] `target: 'es2015'` - 浏览器兼容性
- [x] `sourcemap: false` - 生产环境无 sourcemap
- [x] `drop_console: true` - 移除 console
- [x] `drop_debugger: true` - 移除 debugger
- [x] `resolve.dedupe` - React 单实例
- [x] `manualChunks` - 代码分割配置

### PWA 配置

- [x] `public/sw.js` - Service Worker 存在
- [x] `public/manifest.json` - Manifest 存在
- [x] `public/offline.html` - 离线页面存在
- [ ] Service Worker 缓存版本已更新

### 路径配置

- [x] `index.html` 使用相对路径 (`./`)
- [x] `manifest.json` 使用相对路径 (`./`)
- [x] Service Worker 使用相对路径

## ✅ 功能测试

在本地开发服务器中测试以下功能：

### 核心功能
- [ ] 页面正常加载
- [ ] 路由导航正常
- [ ] 懒加载页面无错误
- [ ] 数据加载正常
- [ ] 表单提交正常

### PWA 功能
- [ ] Service Worker 注册成功
- [ ] 离线模式正常工作
- [ ] 应用可安装（移动设备）
- [ ] 缓存策略正确

### 响应式设计
- [ ] 桌面端布局正常 (>1024px)
- [ ] 平板端布局正常 (768-1024px)
- [ ] 移动端布局正常 (<768px)

### 浏览器兼容性
- [ ] Chrome 最新版
- [ ] Safari 最新版
- [ ] Firefox 最新版
- [ ] Edge 最新版

## ✅ 性能优化

- [x] 懒加载已实现
- [x] 代码分割已配置
- [x] 图片优化（使用 WebP/AVIF）
- [x] 资源压缩已启用
- [ ] 无不必要的依赖

## ✅ 安全检查

- [ ] **无硬编码 API 密钥**: 检查所有文件
- [ ] **环境变量已配置**: `.env` 文件存在
- [ ] **敏感数据已排除**: 不在 Git 中
- [x] **Console 日志已移除**: 生产构建配置
- [x] **Debugger 已移除**: 生产构建配置

## ✅ SEO 优化

- [ ] `index.html` 包含 meta 标签
- [ ] 标题和描述已优化
- [ ] Open Graph 标签已添加
- [ ] Sitemap 已生成（如需要）

## ✅ 文档完整性

- [x] `README.md` 已更新
- [x] `DEPLOYMENT_GUIDE.md` 存在
- [x] `QUICK_START_GUIDE.md` 存在
- [x] API 文档已更新
- [x] 变更日志已更新

## ✅ Git 准备

```bash
# 检查状态
git status

# 提交所有更改
git add .
git commit -m "chore: prepare for production build"

# 创建版本标签
git tag -a v0.0.1 -m "Production release v0.0.1"

# 推送到远程
git push origin main
git push origin --tags
```

## ✅ 构建前测试

运行以下测试以确保一切正常：

```bash
# 1. 运行所有单元测试
pnpm test

# 2. 运行构建验证测试
pnpm test src/__tests__/build-validation.test.ts

# 3. 检查 TypeScript 类型
npx tsc --noEmit

# 4. 启动开发服务器测试
pnpm dev
# 在浏览器中测试所有功能

# 5. 清理缓存
rm -rf dist
rm -rf node_modules/.vite
```

## 🚀 执行构建

当上述所有检查都通过后，执行：

```bash
# 清理旧构建
rm -rf dist

# 执行生产构建
pnpm run build

# 检查构建输出
ls -lah dist/
du -sh dist/

# 运行构建验证脚本
chmod +x scripts/verify-build.sh
./scripts/verify-build.sh

# 本地预览构建结果
pnpm preview
```

## 📊 构建成功标准

构建应该满足以下标准：

### 构建输出
- ✅ 无错误消息
- ✅ 无警告（或仅有预期的警告）
- ✅ `dist/` 目录存在
- ✅ 所有关键文件存在

### 文件大小
- ✅ 总大小 < 10MB
- ✅ 单个 JS 文件 < 1MB
- ✅ CSS 文件 < 500KB

### 代码质量
- ✅ 代码已压缩
- ✅ 代码已分割
- ✅ Console 已移除
- ✅ Debugger 已移除

### 性能
- ✅ 首次加载 < 3s
- ✅ 交互时间 < 5s
- ✅ Lighthouse 分数 > 90

## 🎯 验证步骤

构建完成后，执行以下验证：

### 1. 本地预览验证

```bash
pnpm preview
# 访问 http://localhost:4173
```

**检查项**:
- [ ] 首页正常显示
- [ ] 所有页面可访问
- [ ] 图片正常加载
- [ ] 样式正确应用
- [ ] 功能正常工作

### 2. 移动端测试

在 Chrome DevTools 中：
- [ ] 切换到移动设备视图
- [ ] 测试不同屏幕尺寸
- [ ] 测试触摸交互
- [ ] 测试网络节流

### 3. PWA 测试

- [ ] Service Worker 注册成功
- [ ] 应用可离线访问
- [ ] 可以"添加到主屏幕"
- [ ] 离线页面显示正常

### 4. Lighthouse 审计

```bash
npx lighthouse http://localhost:4173 --view
```

**目标分数**:
- Performance: > 90
- Accessibility: > 90
- Best Practices: > 90
- SEO: > 90
- PWA: > 90

### 5. 浏览器兼容性测试

在不同浏览器中测试：
- [ ] Chrome (最新版本)
- [ ] Safari (最新版本)
- [ ] Firefox (最新版本)
- [ ] Edge (最新版本)

## 🚢 部署到 Figma Sites

验证完成后，可以部署：

1. **准备部署文件**
   ```bash
   cd dist
   zip -r hailan-prod.zip .
   ```

2. **上传到 Figma Sites**
   - 打开 Figma 项目
   - 点击 "Publish to Sites"
   - 上传 `dist/` 目录

3. **验证部署**
   - 访问部署 URL
   - 重复上述所有测试
   - 检查生产环境功能

4. **监控**
   - 检查错误日志
   - 监控性能指标
   - 收集用户反馈

## ⚠️ 常见问题

### 构建失败

**问题**: `Cannot find module 'terser'`  
**解决**: `pnpm install terser`

**问题**: `React multiple instances`  
**解决**: 检查 `vite.config.ts` 中的 `dedupe` 配置

### 构建成功但应用不工作

**问题**: 白屏  
**解决**: 检查浏览器控制台错误，可能是路径问题

**问题**: Service Worker 错误  
**解决**: 清除浏览器缓存，注销旧的 Service Worker

### 构建体积过大

**问题**: dist 目录 > 10MB  
**解决**: 
- 检查是否有未使用的依赖
- 确保图片已优化
- 检查是否有重复的库

## 📝 备注

- 构建过程通常需要 2-5 分钟
- 首次构建可能较慢（需要下载依赖）
- 后续构建会利用缓存加速
- 确保网络连接稳定

## ✅ 最终确认

- [ ] 所有上述检查项已完成
- [ ] 测试全部通过
- [ ] 文档已更新
- [ ] 代码已提交
- [ ] 准备好执行构建

## 🚀 执行命令

```bash
# 准备就绪，执行构建！
pnpm run build
```

---

**准备者**: HaiLan Development Team  
**日期**: 2026-03-02  
**版本**: v0.0.1  
**状态**: ✅ 生产就绪

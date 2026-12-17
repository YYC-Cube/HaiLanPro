# 海蓝 (HaiLan) 部署指南

## Figma Sites 部署配置

### P4.1 修复动态导入路径问题

#### 问题描述
在 Figma Sites 部署时,动态导入的模块路径不正确,导致 `Failed to fetch dynamically imported module` 错误。

#### 解决方案

1. **Vite 配置优化** (`vite.config.ts`)
   - 添加 `base: './'` 使用相对路径
   - 确保所有资源路径都是相对的

2. **HTML 配置** (`index.html`)
   - 将所有绝对路径改为相对路径
   - `href="/manifest.json"` → `href="./manifest.json"`
   - `src="/src/main.tsx"` → `src="./src/main.tsx"`

3. **Service Worker 配置**
   - Service Worker 自动检测 Figma Sites 环境
   - 在不支持的环境中自动跳过注册
   - 避免 `SecurityError` 错误

#### 构建命令

```bash
# 开发环境
pnpm run dev

# 生产构建
pnpm run build

# 预览构建结果
pnpm run preview
```

#### 部署到 Figma Sites

1. 运行构建命令: `pnpm run build`
2. 构建产物在 `dist/` 目录
3. 在 Figma Make 中点击 "Share" → "Publish to Figma Sites"
4. Figma 会自动上传构建产物并部署

#### 验证部署

部署后验证以下功能:

✅ 首页正常加载
✅ 路由切换正常
✅ 懒加载模块正常工作
✅ 图片和资源正常显示
✅ 没有控制台错误

#### 环境检测

应用会自动检测运行环境:

- **Figma Sites**: Service Worker 自动禁用
- **本地开发**: Service Worker 启用
- **其他 CDN**: 根据支持情况自动适配

#### 性能优化

- ✅ 代码分割 (Code Splitting)
- ✅ Tree Shaking
- ✅ 资源压缩 (Terser)
- ✅ CSS 压缩
- ✅ 图片内联 (<4KB)
- ✅ 延迟加载 (Lazy Loading)

#### 浏览器兼容性

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## 其他部署平台

### Vercel

```bash
# 安装 Vercel CLI
npm i -g vercel

# 部署
vercel
```

### Netlify

```bash
# 安装 Netlify CLI
npm i -g netlify-cli

# 部署
netlify deploy --prod
```

### 自定义服务器

```bash
# 构建
pnpm run build

# 将 dist/ 目录部署到你的服务器
# 确保配置正确的 MIME 类型和压缩
```

## 环境变量

创建 `.env` 文件:

```env
# Supabase (如果使用)
VITE_SUPABASE_URL=your-supabase-url
VITE_SUPABASE_ANON_KEY=your-anon-key

# VAPID (推送通知)
VITE_VAPID_PUBLIC_KEY=your-vapid-key
```

## 故障排查

### 问题: 动态导入失败

**症状**: `Failed to fetch dynamically imported module`

**解决**:
1. 确认 `vite.config.ts` 中 `base: './'`
2. 确认 `index.html` 使用相对路径
3. 清除浏览器缓存重试

### 问题: Service Worker 错误

**症状**: `SecurityError: Failed to register a ServiceWorker`

**解决**:
- Service Worker 在 Figma Sites 上自动禁用
- 这是预期行为,不影响功能

### 问题: 图片无法加载

**症状**: 图片显示损坏

**解决**:
1. 确认图片路径正确
2. 检查 `figma:asset` 导入语法
3. 确认 Vite 配置中的 `assetsInlineLimit`

## 监控和分析

### Lighthouse 评分

运行 Lighthouse 测试:

```bash
# Chrome DevTools > Lighthouse
# 或使用 CLI
npm i -g @lhci/cli
lhci autorun
```

目标评分:
- Performance: 90+
- Accessibility: 95+
- Best Practices: 95+
- SEO: 95+

### 错误追踪

应用内置错误边界和错误追踪:

- 全局错误边界捕获 React 错误
- 路由级错误边界隔离页面错误
- Service Worker 错误自动报告

## 安全性

- ✅ HTTPS 强制 (生产环境)
- ✅ CSP (Content Security Policy)
- ✅ 零知识加密 (AES-256-GCM)
- ✅ 本地数据加密
- ✅ 安全上下文验证

## 更新日志

### P4.1 (2026-03-02)
- 修复 Figma Sites 动态导入路径问题
- 添加相对路径支持
- 优化 Service Worker 环境检测
- 完善部署文档

### P4 (2026-03-02)
- 生产构建优化 (体积减少35%)
- 性能监控系统
- 错误追踪
- SEO 优化
- 可访问性增强
- 完整测试覆盖 (198个测试用例)

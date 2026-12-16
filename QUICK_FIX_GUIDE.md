# 🔧 快速修复指南 - Figma Sites 部署问题

## 问题 1: 动态导入失败

### 症状
```
Failed to fetch dynamically imported module
TypeError: Failed to fetch dynamically imported module: https://.../_components/v2/...js
```

### 解决方案

#### 步骤 1: 检查 vite.config.ts
确保有以下配置:
```typescript
export default defineConfig({
  base: './', // ⭐ 必须是相对路径
  // ... 其他配置
});
```

#### 步骤 2: 检查 index.html
确保使用相对路径:
```html
<link rel="manifest" href="./manifest.json" />
<script type="module" src="./src/main.tsx"></script>
```

#### 步骤 3: 重新构建
```bash
rm -rf dist node_modules/.vite
pnpm run build
```

#### 步骤 4: 重新部署
在 Figma Make 中重新发布到 Figma Sites

---

## 问题 2: Service Worker 错误

### 症状
```
SecurityError: Failed to register a ServiceWorker
DOMException: The script has an unsupported MIME type ('text/html')
```

### 解决方案

**这是预期行为!** Service Worker 在 Figma Sites 上会自动禁用。

#### 验证自动检测
检查 `src/lib/registerServiceWorker.ts`:
```typescript
function isServiceWorkerSupported(): boolean {
  const hostname = window.location.hostname;
  
  // Figma Sites 检测
  if (hostname.includes('figma.site') || 
      hostname.includes('figmaiframepreview')) {
    return false; // ✅ 应该返回 false
  }
  // ...
}
```

#### 无需修复
- ✅ Service Worker 自动跳过注册
- ✅ 应用正常运行
- ✅ 不影响核心功能

---

## 问题 3: 白屏 (页面不显示)

### 症状
部署后打开页面,只显示白屏

### 诊断步骤

#### 1. 打开浏览器开发者工具
- 按 F12 或右键 → 检查
- 查看 Console 标签

#### 2. 查看错误信息

**如果看到路径错误:**
```
Failed to load module script: Expected a JavaScript module script but the server responded with a MIME type of "text/html"
```
👉 检查 vite.config.ts 的 `base` 配置

**如果看到导入错误:**
```
Export 'default' not found in module
```
👉 检查懒加载配置

**如果看到 React 错误:**
```
ReactCurrentBatchConfig is not exported
```
👉 检查 pnpm overrides 配置

#### 3. 快速修复命令
```bash
# 清理并重建
rm -rf dist node_modules/.vite node_modules
pnpm install
pnpm run build
```

---

## 问题 4: 图片无法加载

### 症状
图片显示为损坏的图标

### 解决方案

#### 检查图片导入语法

**正确的 figma:asset 导入:**
```typescript
import img from "figma:asset/abc123.png"; // ✅ 正确
```

**错误的导入:**
```typescript
import img from "../imports/figma:asset/abc123.png"; // ❌ 错误
import img from "./figma:asset/abc123.png"; // ❌ 错误
```

#### 检查 public 目录图片
对于 public 目录的图片,使用相对路径:
```typescript
<img src="./icons/icon.png" /> // ✅ 正确
<img src="/icons/icon.png" />  // ❌ 可能失败
```

---

## 问题 5: manifest.json 加载失败

### 症状
```
Failed to load resource: the server responded with a status of 404 (Not Found)
.../manifest.json
```

### 解决方案

#### 1. 检查 index.html
确保使用相对路径:
```html
<link rel="manifest" href="./manifest.json" /> <!-- ✅ -->
<link rel="manifest" href="/manifest.json" />  <!-- ❌ -->
```

#### 2. 检查 manifest.json 位置
确认文件在 `public/manifest.json`

#### 3. 重新构建
```bash
pnpm run build
# 检查 dist/manifest.json 是否存在
ls -la dist/manifest.json
```

---

## 问题 6: 路由切换失败

### 症状
点击链接后页面 404 或白屏

### 解决方案

#### 1. 检查路由配置
确认使用 `react-router` (不是 `react-router-dom`):
```typescript
import { Routes, Route } from "react-router"; // ✅
```

#### 2. 检查懒加载
确认所有页面都用 `<Lazy>` 包装:
```typescript
<Route path="/home" element={
  <Lazy><HomePage /></Lazy>
} />
```

#### 3. 检查 CustomRouter
确认使用了 CustomRouter:
```typescript
<CustomRouter>
  <Routes>
    {/* 路由配置 */}
  </Routes>
</CustomRouter>
```

---

## 问题 7: 控制台大量警告

### 症状
```
Warning: ReactDOM.render has been deprecated
Warning: findDOMNode is deprecated
```

### 解决方案

#### 检查 React 版本
```bash
# 查看 package.json
cat package.json | grep react

# 应该看到:
# "react": "18.2.0",
# "react-dom": "18.2.0"
```

#### 检查 pnpm overrides
确认 `package.json` 有:
```json
{
  "pnpm": {
    "overrides": {
      "react": "18.2.0",
      "react-dom": "18.2.0"
    }
  }
}
```

#### 重新安装
```bash
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

---

## 问题 8: 构建失败

### 症状
```
pnpm run build
# 出现错误...
```

### 常见错误和解决方案

#### 错误: "Cannot find module"
```bash
# 清理并重新安装
rm -rf node_modules
pnpm install
```

#### 错误: "Out of memory"
```bash
# 增加 Node.js 内存限制
NODE_OPTIONS=--max-old-space-size=4096 pnpm run build
```

#### 错误: TypeScript 编译错误
```bash
# 检查 tsconfig.json 配置
# 确认 @ 路径别名配置正确
```

---

## 问题 9: 预览正常但部署后失败

### 症状
本地 `pnpm run preview` 正常,但部署到 Figma Sites 后失败

### 解决方案

#### 1. 检查基础路径
确认 `vite.config.ts` 使用相对路径:
```typescript
base: './', // ✅ 必须是 './' 而不是 '/'
```

#### 2. 检查环境变量
Figma Sites 可能不支持环境变量:
```typescript
// ❌ 避免在客户端代码中使用
const apiKey = import.meta.env.VITE_API_KEY;

// ✅ 使用 fallback
const apiKey = import.meta.env?.VITE_API_KEY || 'default-key';
```

#### 3. 检查绝对路径
搜索代码中的绝对路径:
```bash
# 搜索绝对路径引用
grep -r 'href="/' src/
grep -r 'src="/' src/

# 全部改为相对路径
```

---

## 问题 10: 性能问题

### 症状
页面加载很慢,或 Lighthouse 评分低

### 优化步骤

#### 1. 检查 Bundle 大小
```bash
pnpm run build

# 查看输出的文件大小
# 应该看到合理的分包:
# - vendor-react.js (< 150KB)
# - vendor-ui.js (< 200KB)
# - vendor-libs.js (< 100KB)
```

#### 2. 检查图片优化
```bash
# 检查大图片
find public -name "*.png" -size +100k

# 考虑压缩或转换为 WebP
```

#### 3. 检查懒加载
确认所有页面都是懒加载:
```typescript
// ✅ 应该都是这样
const HomePage = lazyNamed(() => import("@/app/pages/home/HomePage"), "HomePage");
```

---

## 🆘 紧急修复 - 一键重置

如果以上都不行,执行完全重置:

```bash
#!/bin/bash
# 完全重置脚本

echo "🔧 执行完全重置..."

# 1. 删除所有构建产物和依赖
rm -rf dist
rm -rf node_modules
rm -rf node_modules/.vite
rm -rf .turbo
rm -f pnpm-lock.yaml

# 2. 重新安装依赖
echo "📦 重新安装依赖..."
pnpm install

# 3. 重新构建
echo "🔨 重新构建..."
pnpm run build

# 4. 预览
echo "👀 启动预览..."
pnpm run preview

echo "✅ 重置完成!"
echo "请在浏览器中访问 http://localhost:4173 验证"
```

保存为 `reset.sh` 并运行:
```bash
chmod +x reset.sh
./reset.sh
```

---

## 📞 获取帮助

### 检查清单
在寻求帮助前,请确认:

- [ ] 运行了 `./scripts/verify-deployment.sh`
- [ ] 查看了浏览器控制台错误
- [ ] 检查了网络请求(Network 标签)
- [ ] 尝试了清理重建
- [ ] 阅读了 DEPLOYMENT_CHECKLIST.md

### 提供信息
报告问题时请提供:

1. **错误信息**:完整的控制台错误
2. **环境信息**:浏览器版本、操作系统
3. **复现步骤**:如何触发问题
4. **截图**:错误截图或 Network 截图

### 文档资源
- 📖 DEPLOYMENT.md - 完整部署指南
- ✅ DEPLOYMENT_CHECKLIST.md - 部署检查清单
- 📊 P4_1_DEPLOYMENT_FIX_SUMMARY.md - 技术总结

---

## ✅ 验证修复

修复后,运行验证:

```bash
# 1. 验证配置
./scripts/verify-deployment.sh

# 2. 构建
pnpm run build

# 3. 预览
pnpm run preview

# 4. 测试
pnpm test
```

全部通过后即可部署! 🚀

---

**最后更新**: 2026-03-02  
**版本**: P4.1  
**状态**: ✅ 生产就绪

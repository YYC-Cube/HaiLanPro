# 🚀 Figma Sites 动态导入问题 - 快速修复指南

**问题**: Failed to import code layer module  
**优先级**: 🔴 高  
**预计修复时间**: 10-15 分钟

---

## ✅ 已应用的修复

### 1. 简化代码分割策略 ✅

**修改文件**: `vite.config.ts`

**变更**:
```typescript
// 之前：复杂的多级分包
manualChunks: (id) => {
  if (id.includes('node_modules')) {
    if (id.includes('react') || id.includes('react-dom')) {
      return 'vendor-react';
    }
    if (id.includes('@radix-ui') || id.includes('@mui')) {
      return 'vendor-ui';
    }
    if (id.includes('react-router') || id.includes('framer-motion')) {
      return 'vendor-router';
    }
    return 'vendor-libs';
  }
}

// 现在：简化的单一 vendor chunk
manualChunks: (id) => {
  if (id.includes('node_modules')) {
    return 'vendor';
  }
}
```

**优势**:
- ✅ 减少 chunk 数量（从 4+ 个降到 1 个 vendor chunk）
- ✅ 简化依赖关系
- ✅ 更好的 Figma Sites 兼容性
- ✅ 减少动态导入失败的可能性

---

## 🔄 立即执行步骤

### 步骤 1: 清理并重新构建

```bash
# 1. 清理旧构建
rm -rf dist

# 2. 清理缓存（可选但推荐）
rm -rf node_modules/.vite

# 3. 重新构建
pnpm build

# 预期输出应该显示：
# ✓ built in XXs
# dist/index.html                  XX kB
# dist/assets/vendor-[hash].js     XXX kB
# dist/assets/index-[hash].js      XX kB
```

### 步骤 2: 本地验证

```bash
# 1. 启动预览服务器
pnpm preview

# 2. 在浏览器中打开：http://localhost:4173

# 3. 检查控制台
# - 不应该有 "Failed to import" 错误
# - 所有页面应该正常加载

# 4. 测试关键功能
# - 首页加载 ✓
# - 导航到商品详情页 ✓
# - 打开购物车 ✓
# - 访问用户中心 ✓
```

### 步骤 3: 验证构建输出

```bash
# 检查生成的 JavaScript 文件
ls -lh dist/assets/js/

# 预期看到类似这样的输出：
# index-abc123.js     ~150 KB  (主应用代码)
# vendor-def456.js    ~800 KB  (所有第三方库)
# [name]-xyz789.js    ~XX KB   (懒加载的页面 chunks)
```

### 步骤 4: 重新部署到 Figma Sites

**方法 1: 通过 Figma 界面**
1. 打开 Figma Sites
2. 选择 "Upload files" 或 "Replace all files"
3. 上传整个 `dist` 目录
4. 等待部署完成

**方法 2: 拖拽方式**
1. 将 `dist` 目录中的所有文件拖入 Figma Sites
2. 确认替换现有文件
3. 等待上传完成

### 步骤 5: 生产环境验证

访问您的 Figma Sites URL：`https://hailan-pro.figma.site`

**检查清单**:
- [ ] 首页正常加载
- [ ] 打开浏览器 DevTools > Console
- [ ] 没有 "Failed to import" 错误
- [ ] 切换到 Network 标签
- [ ] 所有 JS 文件都是 200 状态码
- [ ] 导航到不同页面测试
- [ ] 所有功能正常工作

---

## 🎯 预期结果

### 修复前的构建输出

```
dist/assets/js/
├── index-[hash].js              (主应用)
├── vendor-react-[hash].js       (React 相关)
├── vendor-ui-[hash].js          (UI 组件库)
├── vendor-router-[hash].js      (路由库)
├── vendor-libs-[hash].js        (其他库)
└── [多个页面 chunk]
```

**问题**: 太多 vendor chunks 可能导致模块解析问题

### 修复后的构建输出

```
dist/assets/js/
├── index-[hash].js              (主应用)
├── vendor-[hash].js             (所有第三方库)
└── [少量页面 chunk]
```

**改进**:
- ✅ 更简洁的结构
- ✅ 更少的网络请求
- ✅ 更可靠的模块解析

---

## 🔍 如果问题仍然存在

### 检查 1: 网络请求

在浏览器中：
1. 打开 DevTools > Network
2. 刷新页面
3. 筛选 "JS"
4. 查找 404 或失败的请求

**如果有失败的请求**:
```
Request URL: https://hailan-pro.figma.site/_components/v2/[hash].js
Status: 404 Not Found
```

**原因**: 文件路径不匹配

**解决方案**: 查看"备选方案"部分

---

### 检查 2: 控制台错误

**如果看到**:
```
Failed to import code layer module
TypeError: Failed to fetch dynamically imported module
```

**解决方案**: 继续执行"备选方案 1"

---

## 🛠️ 备选方案

### 备选方案 1: 完全禁用代码分割

**适用场景**: 如果简化分包后问题仍存在

**修改 vite.config.ts**:

```typescript
build: {
  // ... 其他配置

  rollupOptions: {
    output: {
      // 完全移除 manualChunks
      manualChunks: undefined,
      
      // 内联所有动态导入
      inlineDynamicImports: true,
      
      // 文件命名
      chunkFileNames: 'assets/js/[name]-[hash].js',
      entryFileNames: 'assets/js/[name]-[hash].js',
      assetFileNames: 'assets/[ext]/[name]-[hash].[ext]',
    },
  },
},
```

**注意**: 这会生成一个大的 JS 文件（~1.5 MB），但保证没有动态导入问题。

**执行**:
```bash
rm -rf dist
pnpm build
pnpm preview  # 测试
# 重新部署到 Figma Sites
```

---

### 备选方案 2: 调整 base 路径

**适用场景**: 如果 Figma Sites 的路径解析有问题

**尝试不同的 base 配置**:

```typescript
// 选项 1: 绝对路径（当前是相对路径 './'）
base: '/',

// 选项 2: 指定 Figma Sites 路径
base: '/hailan-pro/',
```

**测试流程**:
1. 修改 `base` 配置
2. `pnpm build`
3. 检查 `dist/index.html` 中的资源路径
4. 部署测试

---

### 备选方案 3: 禁用懒加载（最后手段）

**适用场景**: 如果确认是懒加载导致的问题

**步骤**:

1. **创建测试分支**
```bash
git checkout -b test-no-lazy-loading
```

2. **修改 App.tsx** - 将懒加载改为直接导入

```typescript
// 之前（懒加载）
const HomePage = lazyNamed(() => import("@/app/pages/home/HomePage"), "HomePage");

// 改为（直接导入）
import { HomePage } from "@/app/pages/home/HomePage";
```

**注意**: 这需要修改大量代码，不推荐作为长期方案。

---

## 📊 构建分析

### 安装分析工具

```bash
# 安装 Rollup 可视化插件
pnpm add -D rollup-plugin-visualizer
```

### 修改 vite.config.ts

```typescript
import { visualizer } from 'rollup-plugin-visualizer';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    visualizer({
      open: true,
      gzipSize: true,
      brotliSize: true,
    })
  ],
  // ... 其他配置
});
```

### 运行分析

```bash
pnpm build

# 会自动打开浏览器显示 bundle 分析
# 可以看到：
# - 每个 chunk 的大小
# - 模块依赖关系
# - 重复的模块（如果有）
```

---

## ✅ 成功验证清单

### 本地验证（pnpm preview）

- [ ] ✅ 构建成功，无错误
- [ ] ✅ 构建无警告（或只有预期的警告）
- [ ] ✅ 预览服务器正常启动
- [ ] ✅ 首页加载正常
- [ ] ✅ 所有路由可访问
- [ ] ✅ 控制台无错误
- [ ] ✅ 动态加载的页面正常显示

### Figma Sites 验证

- [ ] ✅ 部署成功
- [ ] ✅ 首页正常加载
- [ ] ✅ 导航功能正常
- [ ] ✅ 控制台无 "Failed to import" 错误
- [ ] ✅ Network 标签中所有请求成功（200）
- [ ] ✅ 页面切换流畅
- [ ] ✅ 所有功能正常工作

---

## 📝 故障排除

### 问题: 构建失败

```bash
# 错误: Cannot find module
# 解决: 检查导入路径
npx tsc --noEmit

# 错误: Out of memory
# 解决: 增加内存
NODE_OPTIONS="--max-old-space-size=4096" pnpm build
```

### 问题: 预览正常但部署后失败

**原因**: Figma Sites 的环境与本地不同

**解决**:
1. 检查 base 路径配置
2. 确保所有资源使用相对路径
3. 检查是否有硬编码的 URL

### 问题: 部分页面可以加载，部分不行

**原因**: 某些特定的懒加载模块有问题

**调试**:
```bash
# 查找使用 React.lazy 的文件
grep -r "React.lazy" src/

# 查找使用 import() 的文件
grep -r "import(" src/
```

---

## 🎉 预期结果

修复成功后，您应该看到：

### 控制台输出

```
✅ [Hydrated]
✅ 所有模块加载成功
✅ 没有错误信息
```

### Network 标签

```
index-[hash].js          200  ~150 KB
vendor-[hash].js         200  ~800 KB
HomePage-[hash].js       200  ~50 KB (懒加载)
...其他资源              200  ...
```

### 用户体验

- ✅ 首页快速加载（<3 秒）
- ✅ 页面切换流畅
- ✅ 无错误提示
- ✅ 所有功能正常

---

## 📞 如果仍需帮助

提供以下信息：

1. **构建日志**
```bash
pnpm build > build.log 2>&1
# 发送 build.log 文件
```

2. **构建输出结构**
```bash
tree dist/ > dist-structure.txt
# 发送 dist-structure.txt
```

3. **浏览器控制台截图**
- 包含完整的错误信息
- Network 标签的失败请求

4. **Figma Sites URL**
- 用于直接测试和调试

---

## 📅 时间线

| 步骤 | 预计时间 | 状态 |
|------|----------|------|
| 清理并重新构建 | 2 分钟 | ⏳ 待执行 |
| 本地验证 | 5 分钟 | ⏳ 待执行 |
| 重新部署 | 3 分钟 | ⏳ 待执行 |
| 生产验证 | 5 分钟 | ⏳ 待执行 |
| **总计** | **15 分钟** | **⏳ 待执行** |

---

## 🎯 下一步操作

**立即执行**:

```bash
# 1. 清理并重新构建
rm -rf dist && pnpm build

# 2. 本地测试
pnpm preview
# 在浏览器中测试：http://localhost:4173

# 3. 如果本地正常，重新部署到 Figma Sites
# （上传 dist 目录的所有文件）

# 4. 访问 https://hailan-pro.figma.site 验证
```

---

**更新日期**: 2026-03-02  
**状态**: 🔧 配置已更新，等待重新构建和部署  
**预计修复时间**: 15 分钟

**祝部署顺利！** 🚀

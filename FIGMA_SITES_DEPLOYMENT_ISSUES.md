# 🚨 Figma Sites 部署问题诊断和解决方案

**问题日期**: 2026-03-02  
**部署平台**: Figma Sites  
**状态**: 🔧 待修复

---

## 📋 问题概述

### 错误 1: 源映射加载失败（低优先级）

```
未能加载源映射
DevTools无法显示已创作的源，但可以调试已部署的代码。
加载 url chrome-extension://gpphkfbcpidddadnkolkpfckpihlkkil/build/installHook.js.map
系统错误:net::ERR_BLOCKED_BY_CLIENT
```

**严重程度**: 🟡 低（可忽略）  
**影响**: 仅影响开发工具显示，不影响应用功能

---

### 错误 2: 动态导入失败（高优先级）⚠️

```
Failed to import code layer module 
TypeError: Failed to fetch dynamically imported module: 
https://hailan-pro.figma.site/_components/v2/98d672d….js
```

**严重程度**: 🔴 高（影响功能）  
**影响**: 部分组件无法加载，可能导致功能异常

---

## 🔍 问题分析

### 根本原因

1. **代码分割策略问题**
   - `manualChunks` 配置可能导致模块依赖关系混乱
   - Figma Sites 对动态导入的路径解析可能有特殊要求

2. **路径解析问题**
   - `base: './'` 相对路径配置
   - Figma Sites 的 `_components/v2/` 目录结构

3. **潜在的懒加载冲突**
   - React.lazy() 组件
   - 动态 import() 语句

---

## 🛠️ 解决方案

### 方案 1: 简化代码分割策略（推荐）✅

**思路**: 减少手动分包，让 Vite 自动处理，更适合 Figma Sites

#### 修改 `vite.config.ts`：

```typescript
// 当前配置（可能有问题）
manualChunks: (id) => {
  if (id.includes('node_modules')) {
    if (id.includes('react') || id.includes('react-dom')) {
      return 'vendor-react';
    }
    // ... 更多分组
  }
}

// 修改为更简单的策略
manualChunks: (id) => {
  // 只分离核心依赖，其他让 Vite 自动处理
  if (id.includes('node_modules')) {
    // 所有 node_modules 打包到一个 vendor chunk
    return 'vendor';
  }
}
```

#### 完整修复配置：

```typescript
build: {
  target: 'es2015',
  minify: 'terser',
  terserOptions: {
    compress: {
      drop_console: true,
      drop_debugger: true,
    },
  },
  cssMinify: true,
  sourcemap: false,
  chunkSizeWarningLimit: 1000,
  
  rollupOptions: {
    output: {
      // 简化的分包策略
      manualChunks: (id) => {
        if (id.includes('node_modules')) {
          return 'vendor';
        }
      },
      chunkFileNames: 'assets/js/[name]-[hash].js',
      entryFileNames: 'assets/js/[name]-[hash].js',
      assetFileNames: 'assets/[ext]/[name]-[hash].[ext]',
    },
  },
  
  assetsInlineLimit: 4096,
  reportCompressedSize: false,
},
```

---

### 方案 2: 禁用手动分包（最简单）

**思路**: 完全移除 `manualChunks`，使用 Vite 默认策略

```typescript
build: {
  target: 'es2015',
  minify: 'terser',
  terserOptions: {
    compress: {
      drop_console: true,
      drop_debugger: true,
    },
  },
  cssMinify: true,
  sourcemap: false,
  chunkSizeWarningLimit: 1000,
  
  rollupOptions: {
    output: {
      // 移除 manualChunks，使用 Vite 默认策略
      chunkFileNames: 'assets/js/[name]-[hash].js',
      entryFileNames: 'assets/js/[name]-[hash].js',
      assetFileNames: 'assets/[ext]/[name]-[hash].[ext]',
    },
  },
  
  assetsInlineLimit: 4096,
  reportCompressedSize: false,
},
```

---

### 方案 3: 检查并修复懒加载组件

**检查项目中的懒加载**：

```bash
# 搜索所有 React.lazy 使用
grep -r "React.lazy" src/

# 搜索所有动态 import
grep -r "import(" src/
```

**常见问题代码**：

```typescript
// ❌ 可能有问题 - 使用了复杂的路径
const ProductPage = React.lazy(() => 
  import('./pages/product/ProductDetailPage')
);

// ✅ 推荐 - 使用简单的相对路径
const ProductPage = React.lazy(() => 
  import('./pages/product/ProductDetailPage.tsx')
);
```

---

### 方案 4: 调整 base 路径配置

**思路**: 测试不同的 base 路径配置

```typescript
// 当前配置
base: './',

// 尝试 1: 使用绝对路径
base: '/',

// 尝试 2: 使用 Figma Sites 的路径
base: '/hailan-pro/',
```

---

## 🔧 实施步骤

### 步骤 1: 应用方案 1（推荐）

1. **备份当前配置**
```bash
cp vite.config.ts vite.config.ts.backup
```

2. **修改配置** - 简化 manualChunks

3. **重新构建**
```bash
# 清理旧构建
rm -rf dist

# 重新构建
pnpm build
```

4. **验证构建输出**
```bash
# 检查 dist 目录结构
ls -la dist/assets/js/

# 应该看到：
# - index-[hash].js
# - vendor-[hash].js
# - 其他动态导入的 chunk
```

5. **重新部署到 Figma Sites**

---

### 步骤 2: 测试方案 2（如果方案 1 无效）

1. **修改配置** - 完全移除 manualChunks
2. **重新构建和部署**
3. **测试应用功能**

---

### 步骤 3: 如果问题持续存在

**调试动态导入问题**：

1. **检查懒加载组件**
```bash
# 找到所有懒加载组件
grep -r "React.lazy" src/app/

# 临时禁用懒加载，改为直接导入测试
```

2. **检查构建输出**
```bash
# 查看生成的 chunk 文件
ls -la dist/assets/js/

# 检查 index.html 中的引用
cat dist/index.html | grep "script"
```

3. **使用 Rollup 可视化插件**
```bash
# 安装插件
pnpm add -D rollup-plugin-visualizer

# 在 vite.config.ts 中添加
import { visualizer } from 'rollup-plugin-visualizer';

plugins: [
  react(),
  tailwindcss(),
  visualizer({ open: true }) // 构建后自动打开分析页面
]
```

---

## 🧪 验证清单

在重新部署后，检查以下项目：

### 本地验证（pnpm preview）

- [ ] `pnpm build` 成功完成
- [ ] 没有构建警告或错误
- [ ] `pnpm preview` 应用正常运行
- [ ] 所有页面可以访问
- [ ] 动态加载的组件正常显示
- [ ] 控制台没有错误

### Figma Sites 验证

- [ ] 首页正常加载
- [ ] 导航功能正常
- [ ] 所有路由可以访问
- [ ] 图片和资源正常显示
- [ ] 控制台没有 "Failed to import" 错误
- [ ] 网络请求都是 200 状态
- [ ] PWA 功能正常（如果启用）

---

## 📊 预期结果

### 修复前

```
dist/
├── assets/
│   ├── js/
│   │   ├── vendor-react-[hash].js
│   │   ├── vendor-ui-[hash].js
│   │   ├── vendor-router-[hash].js
│   │   ├── vendor-libs-[hash].js
│   │   └── [多个小 chunk]
```

**问题**: 过多的 chunk 可能导致 Figma Sites 路径解析问题

### 修复后（方案 1）

```
dist/
├── assets/
│   ├── js/
│   │   ├── index-[hash].js
│   │   ├── vendor-[hash].js
│   │   └── [少量动态 chunk]
```

**优势**: 
- 更简单的依赖关系
- 更少的网络请求
- 更好的 Figma Sites 兼容性

---

## 🔍 深度调试

### 检查网络请求

在浏览器中：

1. 打开 DevTools > Network 标签
2. 刷新页面
3. 筛选 "JS" 文件
4. 查找 404 或失败的请求

**检查失败的请求**：
```
https://hailan-pro.figma.site/_components/v2/98d672d….js
```

**分析**：
- 路径是否正确？
- 文件是否存在于 dist 目录？
- base 路径配置是否正确？

---

### 检查构建输出

```bash
# 1. 查看所有生成的 JS 文件
find dist -name "*.js" -type f

# 2. 检查 index.html 中的引用
cat dist/index.html

# 3. 查看文件大小
du -h dist/assets/js/*.js

# 4. 检查是否有循环依赖
pnpm add -D madge
npx madge --circular src/
```

---

## 🎯 最佳实践建议

### 代码分割

```typescript
// ✅ 推荐 - 简单的分包策略
manualChunks: (id) => {
  if (id.includes('node_modules')) {
    return 'vendor';
  }
}

// ❌ 避免 - 过于复杂的分包
manualChunks: (id) => {
  // 多层嵌套逻辑
  // 太多的 chunk 分组
}
```

### 懒加载

```typescript
// ✅ 推荐 - 页面级别懒加载
const ProductPage = React.lazy(() => import('./pages/ProductPage'));

// ❌ 避免 - 过度懒加载
const SmallComponent = React.lazy(() => import('./SmallComponent'));
```

### Base 路径

```typescript
// ✅ 对于 Figma Sites - 使用相对路径
base: './',

// ✅ 对于自己的域名 - 使用绝对路径
base: '/',
```

---

## 📝 临时解决方案

如果需要快速上线，可以：

### 选项 1: 完全禁用代码分割

```typescript
build: {
  rollupOptions: {
    output: {
      manualChunks: undefined, // 禁用手动分包
      inlineDynamicImports: true, // 内联所有动态导入
    },
  },
}
```

**注意**: 这会生成一个很大的 JS 文件，但保证没有动态导入问题。

---

### 选项 2: 临时禁用懒加载

找到所有 `React.lazy()` 并改为直接导入：

```typescript
// 临时方案 - 改为直接导入
import ProductPage from './pages/ProductPage';

// 原来的懒加载
// const ProductPage = React.lazy(() => import('./pages/ProductPage'));
```

---

## 🚀 推荐执行顺序

### 快速修复（15分钟）

1. **应用方案 1**: 简化 manualChunks 配置
2. **重新构建**: `rm -rf dist && pnpm build`
3. **本地测试**: `pnpm preview`
4. **重新部署**: 上传到 Figma Sites
5. **验证**: 检查是否还有错误

### 如果问题持续（30分钟）

1. **应用方案 2**: 完全移除 manualChunks
2. **重新构建和测试**
3. **如果还有问题**: 检查懒加载组件
4. **最后手段**: 使用临时解决方案（禁用代码分割）

---

## 📞 需要帮助？

如果问题仍未解决，请提供：

1. **构建输出日志**
```bash
pnpm build > build.log 2>&1
```

2. **dist 目录结构**
```bash
tree dist/ > dist-structure.txt
```

3. **浏览器控制台完整错误**
- 截图或复制完整的错误信息

4. **Network 标签的失败请求**
- 请求 URL
- 响应状态码
- 响应内容

---

## ✅ 成功标准

修复成功的标志：

- [ ] 构建无错误和警告
- [ ] `pnpm preview` 本地运行正常
- [ ] Figma Sites 上应用正常加载
- [ ] 控制台没有 "Failed to import" 错误
- [ ] 所有页面和功能正常工作
- [ ] 网络请求都成功（200 状态码）

---

**更新日期**: 2026-03-02  
**文档状态**: 🔧 待修复  
**优先级**: 🔴 高

**下一步**: 选择并执行推荐的修复方案

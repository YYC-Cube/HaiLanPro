# 🛠️ 海蓝 (HaiLan) 本地开发完整指南

> **版本**: v1.0  
> **更新日期**: 2026-03-02  
> **适用对象**: 开发者、新团队成员、接手维护人员

---

## 📋 目录

1. [环境准备](#环境准备)
2. [项目启动](#项目启动)
3. [开发工作流](#开发工作流)
4. [项目结构详解](#项目结构详解)
5. [技术栈说明](#技术栈说明)
6. [开发规范](#开发规范)
7. [常见问题和解决方案](#常见问题和解决方案)
8. [调试技巧](#调试技巧)
9. [测试指南](#测试指南)
10. [性能优化](#性能优化)
11. [版本控制](#版本控制)
12. [团队协作](#团队协作)

---

## 🔧 环境准备

### 必需软件

#### 1. Node.js

**版本要求**: >= 18.0.0

```bash
# 检查版本
node --version

# 如果版本不符，请访问官网下载
# https://nodejs.org/

# 推荐使用 nvm 管理 Node.js 版本
# macOS/Linux
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
nvm install 18
nvm use 18

# Windows
# 下载 nvm-windows: https://github.com/coreybutler/nvm-windows
```

#### 2. pnpm

**版本要求**: >= 8.0.0

```bash
# 安装 pnpm
npm install -g pnpm

# 检查版本
pnpm --version

# 如果版本不符
npm update -g pnpm
```

#### 3. Git

**版本要求**: >= 2.20.0

```bash
# 检查版本
git --version

# macOS
brew install git

# Ubuntu/Debian
sudo apt-get install git

# Windows
# 下载 Git for Windows: https://git-scm.com/
```

#### 4. 推荐的代码编辑器

**VS Code** (推荐)

```bash
# 必需扩展
- ESLint
- Prettier
- TypeScript Vue Plugin (Volar)
- Tailwind CSS IntelliSense
- GitLens

# 可选扩展
- Error Lens
- Auto Rename Tag
- Path Intellisense
- Import Cost
```

### 环境变量配置

创建 `.env.local` 文件（不要提交到 Git）：

```env
# Supabase 配置（如果使用）
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

# API 配置
VITE_API_BASE_URL=http://localhost:3000

# 开发模式
VITE_DEV_MODE=true

# 调试模式
VITE_DEBUG=true
```

### 克隆项目

```bash
# 克隆仓库
git clone https://github.com/YYC-Cube/hailan-pro-prototype.git

# 进入项目目录
cd hailan-pro-prototype

# 查看当前分支
git branch
```

### 安装依赖

```bash
# 安装所有依赖（首次运行或 package.json 更新后）
pnpm install

# 预期输出：
# Lockfile is up to date, resolution step is skipped
# Already up to date
# Done in 10s

# 如果遇到问题，清理后重新安装
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

---

## 🚀 项目启动

### 开发模式启动

```bash
# 启动开发服务器
pnpm dev

# 或者使用 npm
npm run dev

# 预期输出：
# VITE v6.3.5  ready in 1234 ms
#
# ➜  Local:   http://localhost:5173/
# ➜  Network: http://192.168.1.100:5173/
# ➜  press h to show help
```

**访问应用**: 在浏览器中打开 `http://localhost:5173`

### 开发服务器特性

- ✅ **热模块替换 (HMR)**: 代码修改自动刷新
- ✅ **快速刷新**: React 组件状态保留
- ✅ **错误覆盖**: 运行时错误在浏览器中显示
- ✅ **TypeScript 检查**: 实时类型检查

### 常用启动命令

```bash
# 开发模式（默认端口 5173）
pnpm dev

# 指定端口启动
pnpm dev -- --port 3000

# 生产构建
pnpm build

# 预览生产构建
pnpm preview

# 运行测试
pnpm test

# 运行测试（UI 模式）
pnpm test:ui

# 生成测试覆盖率报告
pnpm test:coverage
```

---

## 🔄 开发工作流

### 标准开发流程

```bash
# 1. 拉取最新代码
git pull origin main

# 2. 创建功能分支
git checkout -b feature/your-feature-name

# 3. 安装/更新依赖（如果有变化）
pnpm install

# 4. 启动开发服务器
pnpm dev

# 5. 进行开发工作
# - 修改代码
# - 测试功能
# - 检查样式

# 6. 运行测试
pnpm test

# 7. 提交代码
git add .
git commit -m "feat: your feature description"

# 8. 推送到远程
git push origin feature/your-feature-name

# 9. 创建 Pull Request
```

### 每日开发检查清单

**开始工作前**:
- [ ] 拉取最新代码 (`git pull`)
- [ ] 检查依赖是否更新 (`pnpm install`)
- [ ] 启动开发服务器 (`pnpm dev`)
- [ ] 检查是否有冲突或错误

**开发过程中**:
- [ ] 定期保存代码
- [ ] 使用浏览器开发工具检查
- [ ] 测试不同屏幕尺寸（响应式）
- [ ] 检查控制台错误和警告

**提交代码前**:
- [ ] 运行测试 (`pnpm test`)
- [ ] 检查 TypeScript 错误 (`npx tsc --noEmit`)
- [ ] 清理 console.log
- [ ] 检查代码格式
- [ ] 编写有意义的提交信息

---

## 📁 项目结构详解

```
hailan-pro-prototype/
├── public/                          # 静态资源目录
│   ├── manifest.json               # PWA manifest
│   ├── sw.js                       # Service Worker
│   └── offline.html                # 离线页面
│
├── src/                            # 源代码目录
│   ├── app/                        # 应用核心
│   │   ├── components/             # React 组件
│   │   │   ├── ui/                # UI 基础组件
│   │   │   ├── design-system/     # 设计系统组件
│   │   │   ├── layout/            # 布局组件
│   │   │   ├── ai/                # AI 相关组件
│   │   │   ├── ar/                # AR 相关组件
│   │   │   ├── privacy/           # 隐私相关组件
│   │   │   └── ...                # 其他功能组件
│   │   │
│   │   ├── pages/                  # 页面组件
│   │   │   ├── home/              # 首页
│   │   │   ├── category/          # 分类页
│   │   │   ├── product/           # 商品详情
│   │   │   ├── profile/           # 用户中心
│   │   │   ├── community/         # 社区
│   │   │   └── ...                # 其他页面
│   │   │
│   │   ├── context/                # React Context
│   │   │   ├── CartContext.tsx    # 购物车状态
│   │   │   ├── UserContext.tsx    # 用户状态
│   │   │   ├── PrivacyContext.tsx # 隐私设置
│   │   │   └── PaymentContext.tsx # 支付状态
│   │   │
│   │   ├── data/                   # 模拟数据
│   │   │   ├── mockData.ts        # 商品数据
│   │   │   └── favoritesData.ts   # 收藏数据
│   │   │
│   │   ├── services/               # 业务逻辑服务
│   │   │   ├── favoriteService.ts
│   │   │   ├── paymentService.ts
│   │   │   └── reviewService.ts
│   │   │
│   │   ├── utils/                  # 工具函数
│   │   │   ├── error-tracker.ts
│   │   │   └── performance-monitor.ts
│   │   │
│   │   └── App.tsx                 # 应用根组件
│   │
│   ├── lib/                        # 库和工具
│   │   ├── supabase.ts            # Supabase 客户端
│   │   ├── crypto.ts              # 加密工具
│   │   ├── zkproof.ts             # 零知识证明
│   │   └── utils.ts               # 通用工具
│   │
│   ├── styles/                     # 样式文件
│   │   ├── index.css              # 全局样式入口
│   │   ├── theme.css              # 主题变量
│   │   ├── tailwind.css           # Tailwind 基础
│   │   ├── fonts.css              # 字体定义
│   │   ├── motion.css             # 动画效果
│   │   └── accessibility.css      # 无障碍样式
│   │
│   ├── tokens/                     # Design Tokens
│   │   ├── colors.json            # 颜色定义
│   │   ├── typography.json        # 字体定义
│   │   ├── spacing.json           # 间距定义
│   │   └── motion.json            # 动效定义
│   │
│   ├── types/                      # TypeScript 类型
│   │   └── index.ts               # 全局类型定义
│   │
│   ├── __tests__/                  # 测试文件
│   │   ├── build-validation.test.ts
│   │   ├── deployment.test.ts
│   │   └── ...
│   │
│   └── main.tsx                    # 应用入口
│
├── scripts/                        # 脚本文件
│   └── verify-build.sh            # 构建验证脚本
│
├── docs/                           # 文档目录
│   ├── DEPLOYMENT_GUIDE.md
│   ├── COMPONENT_GUIDE.md
│   └── API_DOCUMENTATION.md
│
├── .env.example                    # 环境变量示例
├── .gitignore                      # Git 忽略文件
├── package.json                    # 项目配置
├── pnpm-lock.yaml                  # 依赖锁定文件
├── vite.config.ts                  # Vite 配置
├── tsconfig.json                   # TypeScript 配置
├── vitest.config.ts                # 测试配置
└── README.md                       # 项目说明
```

### 关键目录说明

#### `/src/app/components/`

存放所有 React 组件，按功能分类：

- `ui/` - 基础 UI 组件（Button、Input、Card 等）
- `design-system/` - 设计系统专用组件
- `layout/` - 布局组件（Navbar、Footer、Sidebar）
- 功能组件 - 按业务功能分类（ai/、ar/、privacy/ 等）

#### `/src/app/pages/`

存放页面级组件，每个页面一个目录：

```typescript
// 页面组件示例
src/app/pages/home/
├── HomePage.tsx              # 主页面组件
├── components/               # 页面专属组件
│   ├── HeroSection.tsx
│   ├── CategoryGrid.tsx
│   └── SmartRecommendations.tsx
└── index.ts                  # 导出文件（可选）
```

#### `/src/app/context/`

全局状态管理，使用 React Context API：

```typescript
// Context 使用示例
import { useCart } from '@/app/context/CartContext';

function MyComponent() {
  const { items, addItem, removeItem } = useCart();
  // ...
}
```

---

## 💻 技术栈说明

### 核心技术

| 技术 | 版本 | 用途 |
|------|------|------|
| **React** | 18.2.0 | UI 框架 |
| **TypeScript** | 5.x | 类型检查 |
| **Vite** | 6.3.5 | 构建工具 |
| **React Router** | 6.x | 路由管理 |
| **Tailwind CSS** | 4.x | 样式框架 |

### UI 组件库

| 库 | 用途 |
|-----|------|
| **Radix UI** | 无障碍基础组件 |
| **Material UI** | 部分复杂组件 |
| **Framer Motion** | 动画效果 |
| **Lucide React** | 图标库 |

### 功能库

| 库 | 用途 |
|-----|------|
| **@supabase/supabase-js** | 后端服务 |
| **react-hook-form** | 表单管理 |
| **recharts** | 图表组件 |
| **sonner** | Toast 通知 |

### 开发工具

| 工具 | 用途 |
|------|------|
| **Vitest** | 单元测试 |
| **@testing-library/react** | 组件测试 |
| **TypeScript** | 类型检查 |

---

## 📝 开发规范

### 1. 代码风格

#### 文件命名

```bash
# 组件文件 - PascalCase
UserProfile.tsx
ProductCard.tsx

# 工具文件 - camelCase
formatDate.ts
apiClient.ts

# 常量文件 - UPPER_SNAKE_CASE
API_CONSTANTS.ts
```

#### 组件命名

```typescript
// ✅ 推荐 - 使用具名导出
export function UserProfile({ userId }: Props) {
  return <div>...</div>;
}

// ✅ 推荐 - 默认导出用于页面组件
export default function HomePage() {
  return <div>...</div>;
}

// ❌ 避免 - 匿名默认导出
export default function() {
  return <div>...</div>;
}
```

#### TypeScript 类型

```typescript
// ✅ 推荐 - 使用 interface 定义组件 Props
interface UserProfileProps {
  userId: string;
  onUpdate?: (user: User) => void;
}

// ✅ 推荐 - 使用 type 定义联合类型
type Status = 'pending' | 'success' | 'error';

// ✅ 推荐 - 明确返回类型
function formatDate(date: Date): string {
  return date.toISOString();
}
```

### 2. 组件开发规范

#### 组件结构

```typescript
import * as React from 'react';
import { useEffect, useState } from 'react';

// 1. 类型定义
interface ComponentProps {
  title: string;
  onAction: () => void;
}

// 2. 组件定义
export function MyComponent({ title, onAction }: ComponentProps) {
  // 3. Hooks（按顺序）
  const [state, setState] = useState<string>('');
  
  useEffect(() => {
    // 副作用
  }, []);

  // 4. 事件处理函数
  const handleClick = () => {
    onAction();
  };

  // 5. 辅助函数
  const helperFunction = () => {
    // ...
  };

  // 6. 渲染
  return (
    <div className="container">
      <h1>{title}</h1>
      <button onClick={handleClick}>Action</button>
    </div>
  );
}
```

#### 组件拆分原则

```typescript
// ❌ 避免 - 组件过大（> 300 行）
function HugePage() {
  // 1000 行代码...
}

// ✅ 推荐 - 拆分为小组件
function ProductPage() {
  return (
    <div>
      <ProductHeader />
      <ProductGallery />
      <ProductInfo />
      <ProductReviews />
    </div>
  );
}
```

### 3. 样式规范

#### Tailwind CSS 使用

```typescript
// ✅ 推荐 - 使用 Tailwind 类名
<div className="flex items-center gap-4 p-6 bg-white rounded-lg shadow-md">
  <span className="text-lg font-semibold text-gray-900">Title</span>
</div>

// ✅ 推荐 - 使用 cn() 工具合并类名
import { cn } from '@/lib/utils';

<div className={cn(
  "base-classes",
  isActive && "active-classes",
  className
)}>
  Content
</div>
```

#### 响应式设计

```typescript
// ✅ 推荐 - 使用 Tailwind 响应式前缀
<div className="
  grid
  grid-cols-1
  md:grid-cols-2
  lg:grid-cols-3
  xl:grid-cols-4
  gap-4
  p-4
  md:p-6
  lg:p-8
">
  {/* 内容 */}
</div>
```

### 4. 状态管理规范

#### Context 使用

```typescript
// ✅ 推荐 - 创建自定义 Hook
export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
}

// 使用
function Component() {
  const { items, addItem } = useCart();
  // ...
}
```

#### 避免 Prop Drilling

```typescript
// ❌ 避免 - 深层传递 props
<Parent>
  <Child user={user}>
    <GrandChild user={user}>
      <GreatGrandChild user={user} />
    </GrandChild>
  </Child>
</Parent>

// ✅ 推荐 - 使用 Context
<UserProvider value={user}>
  <Parent>
    <Child>
      <GrandChild>
        <GreatGrandChild />
      </GrandChild>
    </Child>
  </Parent>
</UserProvider>
```

### 5. 性能优化规范

#### 懒加载

```typescript
// ✅ 推荐 - 使用 React.lazy 懒加载页面
const ProductPage = React.lazy(() => import('./pages/product/ProductDetailPage'));

// 使用 Suspense
<Suspense fallback={<LoadingSpinner />}>
  <ProductPage />
</Suspense>
```

#### Memoization

```typescript
// ✅ 推荐 - 使用 useMemo 缓存计算结果
const expensiveResult = useMemo(() => {
  return expensiveCalculation(data);
}, [data]);

// ✅ 推荐 - 使用 useCallback 缓存回调函数
const handleClick = useCallback(() => {
  doSomething(value);
}, [value]);

// ✅ 推荐 - 使用 React.memo 避免不必要的重渲染
export const ExpensiveComponent = React.memo(function ExpensiveComponent({ data }) {
  return <div>{/* ... */}</div>;
});
```

---

## ⚠️ 常见问题和解决方案

### 问题 1: 端口被占用

**错误信息**:
```
Error: listen EADDRINUSE: address already in use :::5173
```

**解决方案**:

```bash
# 方法 1: 查找并终止占用端口的进程
# macOS/Linux
lsof -ti:5173 | xargs kill -9

# Windows
netstat -ano | findstr :5173
taskkill /PID <PID> /F

# 方法 2: 使用其他端口
pnpm dev -- --port 3000
```

---

### 问题 2: 模块找不到

**错误信息**:
```
Cannot find module '@/app/components/ui/button'
```

**解决方案**:

```bash
# 1. 检查文件是否存在
ls src/app/components/ui/button.tsx

# 2. 检查 tsconfig.json 中的路径配置
# 应该包含：
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  }
}

# 3. 重启 TypeScript 服务器（VS Code）
# Cmd/Ctrl + Shift + P -> "TypeScript: Restart TS Server"

# 4. 清理缓存重新安装
rm -rf node_modules .vite
pnpm install
```

---

### 问题 3: React Hooks 错误

**错误信息**:
```
Error: Invalid hook call. Hooks can only be called inside the body of a function component.
```

**常见原因和解决方案**:

```typescript
// ❌ 错误 - 在条件语句中使用 Hook
function Component() {
  if (condition) {
    useState(0); // 错误！
  }
}

// ✅ 正确 - Hook 必须在顶层调用
function Component() {
  const [state, setState] = useState(0);
  
  if (condition) {
    // 使用 state
  }
}

// ❌ 错误 - 在普通函数中使用 Hook
function helperFunction() {
  const [state] = useState(0); // 错误！
}

// ✅ 正确 - 创建自定义 Hook
function useHelper() {
  const [state] = useState(0);
  return state;
}
```

**检查 React 多实例**:

```bash
# 如果出现 Hook 错误，检查是否有多个 React 实例
npm ls react

# 应该只显示一个版本
# 如果有多个，清理并重新安装
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

---

### 问题 4: Tailwind 样式不生效

**问题**: CSS 类名不生效

**解决方案**:

```bash
# 1. 检查 Tailwind 配置
# 确保 src/styles/tailwind.css 存在并包含：
@import "tailwindcss";

# 2. 检查 main.tsx 是否导入样式
import './styles/index.css'

# 3. 重启开发服务器
# Ctrl + C 停止服务器
pnpm dev

# 4. 清理 Vite 缓存
rm -rf node_modules/.vite
pnpm dev
```

**动态类名问题**:

```typescript
// ❌ 避免 - 动态拼接类名（Tailwind 无法识别）
<div className={`text-${color}-500`}>  // 不会生效

// ✅ 推荐 - 使用完整类名
<div className={color === 'blue' ? 'text-blue-500' : 'text-red-500'}>

// ✅ 推荐 - 使用 cn() 工具
<div className={cn(
  'base-classes',
  {
    'text-blue-500': color === 'blue',
    'text-red-500': color === 'red',
  }
)}>
```

---

### 问题 5: TypeScript 类型错误

**错误信息**:
```
Type 'string' is not assignable to type 'number'
```

**解决方案**:

```typescript
// 1. 检查类型定义
interface User {
  id: string;  // 确认类型
  age: number;
}

// 2. 使用类型断言（谨慎使用）
const value = someValue as number;

// 3. 使用类型守卫
function isString(value: unknown): value is string {
  return typeof value === 'string';
}

if (isString(value)) {
  // value 在这里被推断为 string
}

// 4. 临时禁用类型检查（最后手段）
// @ts-ignore
const result = problematicCode();
```

---

### 问题 6: Service Worker 注册失败

**错误信息**:
```
SecurityError: Failed to register a ServiceWorker
```

**解决方案**:

```bash
# 1. 确保使用 HTTPS 或 localhost
# Service Worker 只能在安全上下文中注册

# 2. 检查 Service Worker 文件路径
# public/sw.js 应该存在

# 3. 清除浏览器 Service Worker
# Chrome: 开发工具 > Application > Service Workers > Unregister

# 4. 检查 Service Worker 代码
# 确保没有语法错误
```

---

### 问题 7: 构建失败

**错误信息**:
```
Error: Build failed with 1 error
```

**解决方案**:

```bash
# 1. 检查 TypeScript 错误
npx tsc --noEmit

# 2. 清理缓存
rm -rf dist node_modules/.vite

# 3. 重新安装依赖
pnpm install

# 4. 检查 vite.config.ts 配置
# 确保所有插件正确配置

# 5. 查看详细错误信息
pnpm build --debug

# 6. 检查是否有循环依赖
# 使用工具检测：
npx madge --circular src/
```

---

### 问题 8: 路由不工作

**问题**: 页面刷新后 404

**解决方案**:

```typescript
// 1. 检查 App.tsx 中的路由配置
import { CustomRouter } from '@/app/components/routing/CustomRouter';

function App() {
  return (
    <CustomRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/products" element={<ProductsPage />} />
      </Routes>
    </CustomRouter>
  );
}

// 2. 开发服务器配置（vite.config.ts）
export default defineConfig({
  // 确保 history mode 正常工作
  server: {
    // ...
  }
});

// 3. 生产环境需要服务器配置
// 所有路由都应该返回 index.html
```

---

### 问题 9: 内存溢出

**错误信息**:
```
JavaScript heap out of memory
```

**解决方案**:

```bash
# 1. 增加 Node.js 内存限制
NODE_OPTIONS="--max-old-space-size=4096" pnpm dev

# 2. 检查是否有内存泄漏
# - 移除未使用的导入
# - 检查循环引用
# - 清理事件监听器

# 3. 优化图片和资源
# - 压缩图片
# - 使用适当的图片格式

# 4. 拆分大文件
# - 将大组件拆分为小组件
# - 使用懒加载
```

---

### 问题 10: Supabase 连接问题

**错误信息**:
```
Error: Invalid Supabase URL
```

**解决方案**:

```bash
# 1. 检查 .env.local 文件
VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJxxx...

# 2. 确保环境变量以 VITE_ 开头
# Vite 只会暴露 VITE_ 前缀的变量

# 3. 重启开发服务器
# 环境变量更改后需要重启
pnpm dev

# 4. 检查 Supabase 配置
# src/lib/supabase.ts
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase credentials');
}

export const supabase = createClient(supabaseUrl, supabaseKey);
```

---

## 🔍 调试技巧

### 1. Chrome DevTools

#### 调试 React 组件

```bash
# 安装 React DevTools 扩展
# https://chrome.google.com/webstore/detail/react-developer-tools/

# 使用方法：
# 1. 打开 Chrome DevTools
# 2. 切换到 "Components" 标签
# 3. 查看组件树和 Props/State
```

#### 性能分析

```bash
# 1. 打开 Performance 标签
# 2. 点击录制按钮
# 3. 执行要分析的操作
# 4. 停止录制并分析结果
```

#### 网络请求调试

```bash
# 1. 打开 Network 标签
# 2. 刷新页面
# 3. 查看所有请求
# 4. 检查请求头、响应、时间
```

### 2. VS Code 调试

创建 `.vscode/launch.json`:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "chrome",
      "request": "launch",
      "name": "Launch Chrome",
      "url": "http://localhost:5173",
      "webRoot": "${workspaceFolder}/src",
      "sourceMaps": true
    }
  ]
}
```

**使用方法**:
1. 在代码中设置断点（点击行号左侧）
2. 按 F5 启动调试
3. 在浏览器中触发断点
4. 在 VS Code 中查看变量和调用栈

### 3. Console 调试技巧

```typescript
// ✅ 推荐 - 使用对象简写查看变量
const user = { name: 'John', age: 30 };
console.log({ user, status, data });

// ✅ 推荐 - 使用 console.table 查看数组
console.table([
  { name: 'John', age: 30 },
  { name: 'Jane', age: 25 }
]);

// ✅ 推荐 - 使用 console.group 组织日志
console.group('User Data');
console.log('Name:', user.name);
console.log('Age:', user.age);
console.groupEnd();

// ✅ 推荐 - 使用 console.time 测量性能
console.time('fetchData');
await fetchData();
console.timeEnd('fetchData');

// ⚠️ 注意 - 生产环境会移除所有 console
// 如果需要保留日志，使用自定义 logger
```

### 4. React 调试技巧

```typescript
// 调试 useEffect
useEffect(() => {
  console.log('Effect triggered', { deps: [a, b, c] });
  
  return () => {
    console.log('Cleanup');
  };
}, [a, b, c]);

// 调试渲染次数
function Component() {
  const renderCount = useRef(0);
  renderCount.current++;
  
  console.log('Render count:', renderCount.current);
  
  // ...
}

// 调试 Props 变化
useEffect(() => {
  console.log('Props changed:', props);
}, [props]);
```

---

## 🧪 测试指南

### 运行测试

```bash
# 运行所有测试
pnpm test

# 运行特定测试文件
pnpm test src/__tests__/build-validation.test.ts

# 监听模式（自动重新运行）
pnpm test --watch

# UI 模式
pnpm test:ui

# 生成覆盖率报告
pnpm test:coverage

# 查看覆盖率报告
open coverage/index.html
```

### 编写测试

```typescript
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { UserProfile } from './UserProfile';

describe('UserProfile', () => {
  it('should render user name', () => {
    render(<UserProfile name="John" />);
    expect(screen.getByText('John')).toBeInTheDocument();
  });

  it('should call onUpdate when button clicked', async () => {
    const onUpdate = vi.fn();
    render(<UserProfile name="John" onUpdate={onUpdate} />);
    
    const button = screen.getByRole('button', { name: /update/i });
    await userEvent.click(button);
    
    expect(onUpdate).toHaveBeenCalledTimes(1);
  });
});
```

### 测试最佳实践

```typescript
// ✅ 推荐 - 测试用户行为，而不是实现细节
test('user can submit form', async () => {
  render(<LoginForm />);
  
  await userEvent.type(screen.getByLabelText(/username/i), 'john');
  await userEvent.type(screen.getByLabelText(/password/i), 'secret');
  await userEvent.click(screen.getByRole('button', { name: /login/i }));
  
  expect(screen.getByText(/welcome/i)).toBeInTheDocument();
});

// ❌ 避免 - 测试实现细节
test('form state updates', () => {
  const { rerender } = render(<LoginForm />);
  expect(getFormState()).toBe('initial'); // 测试内部状态
});
```

---

## ⚡ 性能优化

### 1. 代码分割

```typescript
// ✅ 推荐 - 路由级别的代码分割
const ProductPage = React.lazy(() => import('./pages/product/ProductDetailPage'));

<Suspense fallback={<Loading />}>
  <Routes>
    <Route path="/product/:id" element={<ProductPage />} />
  </Routes>
</Suspense>
```

### 2. 图片优化

```typescript
// ✅ 推荐 - 使用 ImageWithFallback 组件
import { ImageWithFallback } from '@/app/components/figma/ImageWithFallback';

<ImageWithFallback
  src="large-image.jpg"
  alt="Product"
  width={400}
  height={300}
  loading="lazy"
/>
```

### 3. 避免不必要的重渲染

```typescript
// ✅ 使用 React.memo
export const ExpensiveComponent = React.memo(function ExpensiveComponent({ data }) {
  return <div>{/* ... */}</div>;
});

// ✅ 使用 useMemo 缓存计算
const sortedData = useMemo(() => {
  return data.sort((a, b) => a.id - b.id);
}, [data]);

// ✅ 使用 useCallback 缓存回调
const handleClick = useCallback((id: string) => {
  updateItem(id);
}, [updateItem]);
```

### 4. 虚拟滚动

```typescript
// 对于大列表，使用虚拟滚动
// 推荐库：react-virtual, react-window

import { useVirtualizer } from '@tanstack/react-virtual';

function LargeList({ items }) {
  const parentRef = useRef<HTMLDivElement>(null);
  
  const virtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 50,
  });
  
  return (
    <div ref={parentRef} style={{ height: '500px', overflow: 'auto' }}>
      {virtualizer.getVirtualItems().map(virtualRow => (
        <div key={virtualRow.key} style={{ height: virtualRow.size }}>
          {items[virtualRow.index]}
        </div>
      ))}
    </div>
  );
}
```

---

## 📌 版本控制

### Git 工作流

```bash
# 1. 创建功能分支
git checkout -b feature/user-profile

# 2. 定期提交
git add .
git commit -m "feat: add user profile page"

# 3. 推送到远程
git push origin feature/user-profile

# 4. 创建 Pull Request
# 在 GitHub 上创建 PR

# 5. 代码审查后合并
# 合并后删除本地分支
git checkout main
git pull
git branch -d feature/user-profile
```

### 提交信息规范

```bash
# 格式：<type>(<scope>): <subject>

# 类型（type）：
# feat: 新功能
# fix: 修复 bug
# docs: 文档更新
# style: 代码格式（不影响代码运行）
# refactor: 重构
# perf: 性能优化
# test: 测试相关
# chore: 构建过程或辅助工具变动

# 示例：
git commit -m "feat(auth): add login functionality"
git commit -m "fix(cart): resolve quantity update issue"
git commit -m "docs: update API documentation"
git commit -m "refactor(components): simplify Button component"
```

### 分支策略

```bash
# 主要分支
main           # 生产环境代码
develop        # 开发环境代码（如果使用）

# 功能分支
feature/*      # 新功能
fix/*          # Bug 修复
hotfix/*       # 紧急修复
refactor/*     # 重构
```

---

## 👥 团队协作

### 代码审查检查清单

**审查者需要检查**:
- [ ] 代码是否符合项目规范
- [ ] 是否有明显的 bug
- [ ] 测试是否充分
- [ ] 性能是否有影响
- [ ] 是否有安全问题
- [ ] 文档是否更新
- [ ] 是否有不必要的代码

### 提交 PR 前检查清单

**开发者需要确认**:
- [ ] 代码已经过本地测试
- [ ] 所有测试通过 (`pnpm test`)
- [ ] TypeScript 无错误 (`npx tsc --noEmit`)
- [ ] 代码格式正确
- [ ] 提交信息规范
- [ ] 已删除 console.log 和调试代码
- [ ] 文档已更新（如需要）
- [ ] 添加了必要的测试

### 沟通工具

**推荐工具**:
- **Slack/Discord**: 日常沟通
- **GitHub Issues**: 问题跟踪
- **GitHub Projects**: 项目管理
- **Notion/Confluence**: 文档协作

---

## 📞 获取帮助

### 文档资源

1. **项目文档**:
   - `README.md` - 项目概述
   - `QUICK_START_GUIDE.md` - 快速开始
   - `DOCUMENTATION_INDEX.md` - 文档索引

2. **在线资源**:
   - [React 官方文档](https://react.dev/)
   - [Vite 官方文档](https://vitejs.dev/)
   - [Tailwind CSS 文档](https://tailwindcss.com/)

### 常见问题解决流程

```
遇到问题
  ↓
查看本文档的"常见问题"部分
  ↓
搜索项目 Issues (GitHub)
  ↓
查看官方文档
  ↓
搜索 Stack Overflow
  ↓
询问团队成员
  ↓
创建新 Issue
```

---

## ✅ 开发环境检查清单

**每日开始工作前**:
- [ ] 拉取最新代码 (`git pull`)
- [ ] 检查依赖更新 (`pnpm install`)
- [ ] 启动开发服务器 (`pnpm dev`)
- [ ] 检查浏览器控制台无错误

**开发过程中**:
- [ ] 定期保存和提交代码
- [ ] 测试不同屏幕尺寸
- [ ] 检查性能（DevTools Performance）
- [ ] 清理未使用的导入和代码

**提交代码前**:
- [ ] 运行测试 (`pnpm test`)
- [ ] 检查 TypeScript (`npx tsc --noEmit`)
- [ ] 清理 console.log
- [ ] 编写提交信息
- [ ] 推送代码并创建 PR

---

## 🎉 总结

本文档涵盖了海蓝 (HaiLan) 项目本地开发的所有关键方面：

- ✅ 环境配置和项目启动
- ✅ 开发工作流和最佳实践
- ✅ 项目结构和技术栈说明
- ✅ 代码规范和组件开发
- ✅ 常见问题和解决方案（10+）
- ✅ 调试技巧和测试指南
- ✅ 性能优化和版本控制
- ✅ 团队协作和帮助资源

遇到问题时，请先查阅本文档的相关部分。如果问题仍未解决，请参考"获取帮助"部分寻求支持。

---

**文档版本**: v1.0  
**最后更新**: 2026-03-02  
**维护者**: HaiLan Development Team  
**联系方式**: admin@0379.email

**祝开发顺利！** 🚀

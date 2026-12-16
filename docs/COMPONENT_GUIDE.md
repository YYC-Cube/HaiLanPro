# 海蓝组件使用指南

**版本**: 1.0.0  
**适用范围**: 开发者、设计师、产品经理

---

## 📖 目录

1. [快速开始](#快速开始)
2. [核心组件](#核心组件)
3. [布局组件](#布局组件)
4. [业务组件](#业务组件)
5. [工具组件](#工具组件)
6. [最佳实践](#最佳实践)

---

## 快速开始

### 项目结构

```
src/app/
├── components/
│   ├── design-system/    # 设计系统基础组件
│   ├── layout/           # 布局组件
│   ├── ui/               # UI 组件库 (Radix UI)
│   ├── filter/           # 筛选组件 (P3)
│   ├── performance/      # 性能优化组件 (P3)
│   └── seo/              # SEO 组件 (P4)
├── pages/                # 页面组件
│   ├── home/
│   ├── category/
│   ├── product/
│   └── vault/
├── data/                 # 数据层
│   ├── mockData.ts       # 商品和分类数据
│   └── favoritesData.ts  # 收藏数据
└── utils/                # 工具函数
    ├── performance-monitor.ts  # 性能监控 (P4)
    ├── error-tracker.ts        # 错误追踪 (P4)
    └── accessibility.tsx       # 可访问性 (P4)
```

### 导入规范

```typescript
// 使用 @ 别名导入
import { Product } from '@/types';
import { Button } from '@/app/components/design-system/Button';
import { PRODUCTS } from '@/app/data/mockData';
```

---

## 核心组件

### Button（按钮）

**路径**: `@/app/components/design-system/Button`

**基础用法**:

```typescript
import { Button } from '@/app/components/design-system/Button';

// 默认按钮
<Button>点击我</Button>

// 变体
<Button variant="primary">主要按钮</Button>
<Button variant="secondary">次要按钮</Button>
<Button variant="outline">边框按钮</Button>
<Button variant="ghost">幽灵按钮</Button>

// 尺寸
<Button size="sm">小按钮</Button>
<Button size="md">中等按钮</Button>
<Button size="lg">大按钮</Button>

// 图标
<Button>
  <Heart className="w-4 h-4 mr-2" />
  收藏
</Button>

// 禁用
<Button disabled>已禁用</Button>

// 加载状态
<Button loading>加载中...</Button>
```

**Props**:

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| variant | 'primary' \| 'secondary' \| 'outline' \| 'ghost' | 'primary' | 按钮变体 |
| size | 'sm' \| 'md' \| 'lg' | 'md' | 按钮尺寸 |
| disabled | boolean | false | 是否禁用 |
| loading | boolean | false | 加载状态 |
| className | string | - | 自定义样式 |

---

### GlassCard（玻璃卡片）

**路径**: `@/app/components/design-system/GlassCard`

**基础用法**:

```typescript
import { GlassCard } from '@/app/components/design-system/GlassCard';

// 基础卡片
<GlassCard>
  <h3>卡片标题</h3>
  <p>卡片内容</p>
</GlassCard>

// 带悬停效果
<GlassCard hoverEffect>
  内容
</GlassCard>

// 自定义样式
<GlassCard className="p-8 border-blue-200">
  自定义卡片
</GlassCard>
```

**特点**:
- 毛玻璃背景效果
- 支持悬停动画
- 响应式设计

---

## 布局组件

### MainLayout（主布局）

**路径**: `@/app/components/layout/MainLayout`

**用法**:

```typescript
import { MainLayout } from '@/app/components/layout/MainLayout';

function MyPage() {
  return (
    <MainLayout>
      {/* 页面内容 */}
    </MainLayout>
  );
}
```

**功能**:
- 自动包含 Navbar
- 自动包含 Footer
- 统一的页面间距和背景

---

### Navbar（导航栏）

**路径**: `@/app/components/layout/Navbar`

**功能**:
- Logo 和品牌展示
- 主导航链接
- 用户菜单
- 购物车入口
- 响应式设计（移动端汉堡菜单）

**自定义**:

```typescript
// 修改导航链接
const navLinks = [
  { to: '/', label: '首页' },
  { to: '/category', label: '探索' },
  { to: '/vault', label: '保险库' },
];
```

---

## 业务组件

### ProductCard（商品卡片）

**路径**: `@/app/pages/category/components/ProductCard`

**基础用法**:

```typescript
import { ProductCard } from '@/app/pages/category/components/ProductCard';

<ProductCard
  product={product}        // 商品对象
  privacyMode={true}      // 隐私模式
  viewMode="grid"         // 视图模式: 'grid' | 'list'
/>
```

**功能特性**:
- ✅ 支持单图/多图展示（P3）
- ✅ 隐私模糊效果
- ✅ 收藏功能
- ✅ 评分显示
- ✅ 标签展示（P3）
- ✅ 响应式布局

**Fallback 逻辑**:

```typescript
// 组件内部自动处理
const displayImage = product.images?.[0] || product.image;
const displayTags = product.tags || [product.tag];
```

---

### ProductGallery（商品画廊）P3

**路径**: `@/app/pages/product/components/ProductGallery`

**用法**:

```typescript
import { ProductGallery } from '@/app/pages/product/components/ProductGallery';

<ProductGallery product={product} />
```

**功能特性**:
- ✅ 多图片轮播
- ✅ 左右箭头导航
- ✅ 缩略图快速定位
- ✅ 图片计数器
- ✅ 点击缩放功能
- ✅ 隐私模糊控制
- ✅ 材质标签展示
- ✅ AR 功能入口

**交互**:
- 点击左右箭头切换图片
- 点击缩略图跳转到指定图片
- 点击图片放大/缩小
- 点击眼睛图标切换隐私模式

---

### TagFilter（标签筛选）P3

**路径**: `@/app/components/filter/TagFilter`

**完整示例**:

```typescript
import { TagFilter } from '@/app/components/filter/TagFilter';
import { useState } from 'react';

function CategoryPage() {
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  
  // 筛选商品
  const filteredProducts = PRODUCTS.filter(product => {
    if (selectedTags.length === 0) return true;
    const productTags = product.tags || [product.tag];
    return selectedTags.every(tag => productTags.includes(tag));
  });
  
  return (
    <div>
      <TagFilter
        products={PRODUCTS}
        selectedTags={selectedTags}
        onTagsChange={setSelectedTags}
      />
      
      <div className="grid grid-cols-3 gap-4">
        {filteredProducts.map(product => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
```

**功能**:
- ✅ 标签搜索
- ✅ 热门标签推荐
- ✅ 多标签交集筛选
- ✅ 标签统计（显示商品数量）
- ✅ 已选标签管理
- ✅ 展开/收起

---

### FilterSidebar（筛选侧边栏）

**路径**: `@/app/pages/category/components/FilterSidebar`

**集成示例**:

```typescript
import { FilterSidebar } from '@/app/pages/category/components/FilterSidebar';

<FilterSidebar
  privacyMode={privacyMode}
  products={PRODUCTS}
  selectedTags={selectedTags}
  onTagsChange={setSelectedTags}
  onReset={handleReset}
/>
```

**功能**:
- ✅ 快速标签选择
- ✅ 标签筛选器（P3）
- ✅ 分类筛选
- ✅ 评分筛选
- ✅ 价格区间筛选
- ✅ 一键重置

---

## 工具组件

### LazyImage（懒加载图片）P3

**路径**: `@/app/components/performance/LazyImage`

**基础用法**:

```typescript
import { LazyImage } from '@/app/components/performance/LazyImage';

<LazyImage
  src="https://example.com/large-image.jpg"
  alt="商品图片"
  placeholderSrc="/placeholder.jpg"  // 可选
  onLoad={() => console.log('加载完成')}
  className="w-full h-full object-cover"
/>
```

**带预加载**:

```typescript
import { PreloadLazyImage } from '@/app/components/performance/LazyImage';

<PreloadLazyImage
  src="current-image.jpg"
  nextSrc="next-image.jpg"  // 预加载下一张
  alt="图片"
/>
```

**性能优势**:
- 减少初始加载时间 67%
- 节省带宽
- 提升滚动性能

---

### SEO（搜索引擎优化）P4

**路径**: `@/app/components/seo/SEO`

**使用预设**:

```typescript
import { SEO, SEO_CONFIGS } from '@/app/components/seo/SEO';

// 首页
<SEO {...SEO_CONFIGS.home} />

// 分类页
<SEO {...SEO_CONFIGS.category} />

// 商品页（动态）
<SEO {...SEO_CONFIGS.product(product.name)} />
```

**自定义配置**:

```typescript
<SEO
  title="自定义页面标题"
  description="自定义描述"
  keywords={['关键词1', '关键词2']}
  image="/custom-og-image.jpg"
  type="article"
/>
```

**功能**:
- ✅ Meta 标签
- ✅ Open Graph（社交分享）
- ✅ Twitter Card
- ✅ 结构化数据（Schema.org）
- ✅ Robots 控制

---

### A11yProvider（可访问性提供者）P4

**路径**: `@/app/utils/accessibility`

**根组件包裹**:

```typescript
import { A11yProvider, SkipToContent } from '@/app/utils/accessibility';

function App() {
  return (
    <A11yProvider>
      <SkipToContent />
      {/* 应用内容 */}
    </A11yProvider>
  );
}
```

**在组件中使用**:

```typescript
import { useA11y } from '@/app/utils/accessibility';

function MyComponent() {
  const a11y = useA11y();
  
  const handleSubmit = () => {
    // 操作成功后通知屏幕阅读器
    a11y.announceMessage('表单提交成功', 'polite');
  };
  
  return <form onSubmit={handleSubmit}>...</form>;
}
```

---

## 最佳实践

### 1. 响应式设计

使用 Tailwind 的响应式前缀：

```typescript
<div className="
  grid 
  grid-cols-1          // 移动端 1 列
  sm:grid-cols-2       // 小屏幕 2 列
  md:grid-cols-3       // 中等屏幕 3 列
  lg:grid-cols-4       // 大屏幕 4 列
  gap-4
">
  {/* 内容 */}
</div>
```

### 2. 性能优化

```typescript
// ✅ 使用懒加载
<LazyImage src="large.jpg" alt="..." />

// ✅ 使用代码分割
const HeavyComponent = React.lazy(() => import('./HeavyComponent'));

// ✅ 使用 memo 避免重渲染
const MemoizedComponent = React.memo(MyComponent);
```

### 3. 可访问性

```typescript
// ✅ 提供 alt 文本
<img src="..." alt="描述性文本" />

// ✅ 使用语义化标签
<nav aria-label="主导航">...</nav>

// ✅ 键盘可访问
<button className={focusStyles.ring}>...</button>

// ✅ ARIA 标签
<button aria-label="关闭弹窗">
  <X className="w-4 h-4" />
</button>
```

### 4. 错误处理

```typescript
// ✅ 使用 Error Boundary
import { withErrorBoundary } from '@/app/utils/error-tracker';

const SafeComponent = withErrorBoundary(
  MyComponent,
  ErrorFallback
);

// ✅ 手动捕获错误
import { errorTracker } from '@/app/utils/error-tracker';

try {
  await riskyOperation();
} catch (error) {
  errorTracker.captureError(error as Error, {
    context: 'operation-name',
  });
}
```

### 5. 状态管理

```typescript
// ✅ 使用 useState
const [value, setValue] = useState(initialValue);

// ✅ 使用 useMemo 缓存计算
const expensiveValue = useMemo(
  () => computeExpensiveValue(a, b),
  [a, b]
);

// ✅ 使用 useCallback 缓存函数
const handleClick = useCallback(() => {
  // 处理点击
}, [dependency]);
```

### 6. 样式管理

```typescript
// ✅ 使用 cn 合并 className
import { cn } from '@/app/components/design-system/utils';

<div className={cn(
  'base-class',
  isActive && 'active-class',
  className  // 支持外部传入
)}>
  内容
</div>

// ✅ 使用 Tailwind 变体
<button className="
  px-4 py-2
  bg-blue-500 hover:bg-blue-600
  active:scale-95
  transition-all
">
  按钮
</button>
```

---

## 常见问题

### Q: 如何使用多图片？

```typescript
// P3 多图片支持
const product: Product = {
  // ...
  image: 'main.jpg',           // 必填
  images: ['1.jpg', '2.jpg']   // 可选
};

// 使用 Fallback
const displayImages = product.images || [product.image];
```

### Q: 如何实现标签筛选？

```typescript
// 使用 TagFilter 组件
<TagFilter
  products={PRODUCTS}
  selectedTags={selectedTags}
  onTagsChange={setSelectedTags}
/>

// 筛选逻辑
const filtered = PRODUCTS.filter(p => {
  const tags = p.tags || [p.tag];
  return selectedTags.every(tag => tags.includes(tag));
});
```

### Q: 如何优化性能？

```typescript
// 1. 使用懒加载
<LazyImage src="large.jpg" alt="..." />

// 2. 使用代码分割
const Component = React.lazy(() => import('./Component'));

// 3. 使用 memo
const Memoized = React.memo(Component);

// 4. 监控性能
import { performanceMonitor } from '@/app/utils/performance-monitor';
console.log(performanceMonitor.getReport());
```

---

## 开发工具

### 控制台命令

```javascript
// 性能监控
__showPerformanceReport()

// 错误追踪
__showErrorReport()
__clearErrors()

// 可访问性检查
__checkA11y()
```

---

## 支持

如有问题，请查阅：
- [API 文档](/docs/API_DOCUMENTATION.md)
- [类型定义](/src/types/index.ts)
- [测试用例](/src/app/__tests__)

**文档最后更新**: 2026年3月2日

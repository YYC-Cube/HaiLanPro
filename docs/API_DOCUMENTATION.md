# 海蓝 API 文档

**版本**: 1.0.0  
**最后更新**: 2026年3月2日

---

## 📚 目录

1. [类型系统](#类型系统)
2. [数据层 API](#数据层-api)
3. [工具函数](#工具函数)
4. [组件 API](#组件-api)
5. [Hook API](#hook-api)
6. [性能监控](#性能监控)
7. [错误追踪](#错误追踪)
8. [可访问性](#可访问性)

---

## 类型系统

### Product（商品类型）

完整的商品类型定义，支持 P0-P3 的所有字段。

```typescript
interface Product {
  // 基础字段 (P0)
  id: string;
  name: string;
  price: number;
  rating: number;
  reviewCount: number;
  
  // 图片字段 (P1 扩展, P2 Fallback)
  image: string;              // 主图片 (必填)
  images?: string[];          // 多图片 (可选, P3 画廊)
  
  // 标签字段 (P1 扩展, P2 Fallback)
  tag: string;                // 单标签 (必填)
  tags?: string[];            // 多标签 (可选, P3 筛选)
  
  // 分类字段 (P1 规范化)
  category: string;           // 子分类
  mainCategory: MainCategoryType; // 主分类: 'CARE' | 'PLAY' | 'SMART'
  
  // 扩展字段 (P1 定义, P3 应用)
  material?: string[];        // 材质信息
  compatibility?: string[];   // 设备兼容性
  features?: string[];        // 功能特性
  
  // 状态字段
  isPrivate: boolean;         // 是否私密
  stockStatus: 'in_stock' | 'out_of_stock' | 'pre_order';
  isNew?: boolean;            // 新品标识
  isSmart?: boolean;          // 智能设备标识
  arEnabled?: boolean;        // AR 功能标识
  
  // 其他字段
  description?: string;       // 描述
  brand?: string;             // 品牌
  sku?: string;              // SKU
}
```

**使用示例**:

```typescript
// P3 完整商品
const product: Product = {
  id: 'prod-001',
  name: '智能健康追踪器',
  price: 1299,
  rating: 4.8,
  reviewCount: 200,
  image: 'main.jpg',
  images: ['main.jpg', 'side.jpg', 'detail.jpg'], // P3 多图
  tag: '热销',
  tags: ['热销', '智能', '新品'], // P3 多标签
  category: 'smart-tracker',
  mainCategory: 'SMART',
  material: ['医用级硅胶', 'ABS'],
  compatibility: ['iOS', 'Android'],
  features: ['AI分析', 'App控制'],
  isPrivate: true,
  stockStatus: 'in_stock',
  isNew: true,
  isSmart: true,
  arEnabled: true,
};

// Fallback 示例 (P2 兼容)
const displayImages = product.images || [product.image];
const displayTags = product.tags || [product.tag];
```

---

## 数据层 API

### PRODUCTS

商品数据数组，包含所有商品信息。

```typescript
import { PRODUCTS } from '@/app/data/mockData';

// 获取所有商品
const allProducts = PRODUCTS;

// 按分类筛选
const smartProducts = PRODUCTS.filter(p => p.mainCategory === 'SMART');

// 按标签筛选 (P3)
const hotProducts = PRODUCTS.filter(p => {
  const tags = p.tags || [p.tag];
  return tags.includes('热销');
});
```

### CATEGORIES

分类数据数组。

```typescript
import { CATEGORIES } from '@/app/data/mockData';

// 获取所有分类
const allCategories = CATEGORIES;

// 按主分类筛选
const careCategories = CATEGORIES.filter(c => c.mainCategory === 'CARE');
```

### FAVORITES

收藏数据。

```typescript
import { FAVORITES } from '@/app/data/favoritesData';

// 获取收藏列表
const favoritesList = FAVORITES.lists;

// 获取推荐商品
const recommendations = FAVORITES.recommendations;
```

---

## 工具函数

### cn (className 合并)

合并和去重 className。

```typescript
import { cn } from '@/app/components/design-system/utils';

// 基础使用
const className = cn('base-class', 'additional-class');

// 条件 className
const className = cn(
  'base-class',
  isActive && 'active-class',
  isDisabled && 'disabled-class'
);

// 覆盖 className
const className = cn('text-red-500', 'text-blue-500'); // 'text-blue-500'
```

---

## 组件 API

### TagFilter (P3 标签筛选)

智能标签筛选组件。

```typescript
import { TagFilter } from '@/app/components/filter/TagFilter';

<TagFilter
  products={PRODUCTS}              // 商品数组
  selectedTags={['热销', '智能']}   // 已选标签
  onTagsChange={(tags) => {...}}   // 标签变化回调
  className="custom-class"         // 自定义样式
/>
```

**功能特性**:
- ✅ 标签搜索
- ✅ 热门标签推荐
- ✅ 多标签交集筛选
- ✅ 标签统计显示

### LazyImage (P3 懒加载)

图片懒加载组件。

```typescript
import { LazyImage } from '@/app/components/performance/LazyImage';

<LazyImage
  src="image.jpg"                  // 图片 URL
  alt="图片描述"                    // 替代文本
  placeholderSrc="placeholder.jpg" // 占位图 (可选)
  onLoad={() => {...}}             // 加载完成回调
  onError={() => {...}}            // 加载错误回调
  className="custom-class"
/>
```

**性能优化**:
- ✅ IntersectionObserver 懒加载
- ✅ 占位符支持
- ✅ 错误处理
- ✅ 平滑过渡动画

### SEO (P4 SEO 优化)

SEO 优化组件。

```typescript
import { SEO, SEO_CONFIGS } from '@/app/components/seo/SEO';

// 使用预设配置
<SEO {...SEO_CONFIGS.home} />

// 自定义配置
<SEO
  title="页面标题"
  description="页面描述"
  keywords={['关键词1', '关键词2']}
  image="/og-image.jpg"
  url="https://hailan.app/page"
  type="article"
  noindex={false}
  nofollow={false}
/>
```

**功能特性**:
- ✅ Meta 标签
- ✅ Open Graph
- ✅ Twitter Card
- ✅ 结构化数据

---

## Hook API

### useA11y (P4 可访问性)

可访问性 Hook。

```typescript
import { useA11y } from '@/app/utils/accessibility';

function MyComponent() {
  const a11y = useA11y();
  
  // 公告消息
  a11y.announceMessage('操作成功', 'polite');
  
  // 焦点管理
  a11y.focusElement('#element-id');
  
  // 焦点陷阱
  const cleanup = a11y.trapFocus('#modal');
  
  return <div>...</div>;
}
```

---

## 性能监控

### performanceMonitor (P4)

性能监控工具。

```typescript
import { performanceMonitor } from '@/app/utils/performance-monitor';

// 获取性能指标
const metrics = performanceMonitor.getMetrics();
console.log(metrics.loadTime);

// 性能标记
performanceMonitor.mark('operation-start');
// ... 执行操作
performanceMonitor.mark('operation-end');
performanceMonitor.measure('operation', 'operation-start', 'operation-end');

// 获取性能评分
const score = performanceMonitor.getScore(); // 0-100

// 生成报告
console.log(performanceMonitor.getReport());
```

**性能指标**:
- loadTime: 总加载时间
- firstContentfulPaint: FCP
- largestContentfulPaint: LCP
- firstInputDelay: FID
- cumulativeLayoutShift: CLS

---

## 错误追踪

### errorTracker (P4)

错误追踪工具。

```typescript
import { errorTracker } from '@/app/utils/error-tracker';

// 手动捕获错误
try {
  // ... 代码
} catch (error) {
  errorTracker.captureError(error as Error, {
    context: 'operation-name',
    userId: 'user-123',
  });
}

// 捕获警告
errorTracker.captureWarning('这是一个警告', { level: 'low' });

// 获取错误统计
const stats = errorTracker.getStats();
console.log(`共 ${stats.total} 个错误`);

// 生成报告
console.log(errorTracker.getReport());

// 导出错误日志
const json = errorTracker.exportErrors();
```

**React Error Boundary**:

```typescript
import { withErrorBoundary } from '@/app/utils/error-tracker';

const SafeComponent = withErrorBoundary(MyComponent, FallbackComponent);
```

---

## 可访问性

### ARIA 标签

```typescript
import { ariaLabels } from '@/app/utils/accessibility';

<nav aria-label={ariaLabels.mainNavigation}>
  ...
</nav>

<button aria-label={ariaLabels.close}>
  <X />
</button>
```

### 焦点样式

```typescript
import { focusStyles } from '@/app/utils/accessibility';

<button className={cn('base-styles', focusStyles.ring)}>
  按钮
</button>
```

### 键盘导航

```typescript
import { KeyboardShortcuts } from '@/app/utils/accessibility';

function App() {
  return (
    <>
      <KeyboardShortcuts />
      {/* 其他内容 */}
    </>
  );
}
```

**快捷键列表**:
- `Ctrl + /`: 显示快捷键
- `Tab`: 切换焦点
- `Shift + Tab`: 反向切换
- `Enter`: 激活/选择
- `Esc`: 关闭弹窗

---

## 开发工具

### 控制台命令

开发环境下可用的调试命令:

```javascript
// 性能监控
__showPerformanceReport() // 显示性能报告

// 错误追踪
__showErrorReport()       // 显示错误报告
__clearErrors()           // 清除错误日志
__exportErrors()          // 导出错误日志

// 可访问性
__checkA11y()             // 检查可访问性问题
```

---

## 最佳实践

### 1. 使用 Fallback 模式

```typescript
// ✅ 正确：使用 Fallback
const images = product.images || [product.image];
const tags = product.tags || [product.tag];

// ❌ 错误：直接使用可选字段
const images = product.images; // 可能为 undefined
```

### 2. 性能优化

```typescript
// ✅ 使用懒加载
<LazyImage src="large-image.jpg" alt="..." />

// ✅ 使用代码分割
const Component = React.lazy(() => import('./Component'));
```

### 3. 可访问性

```typescript
// ✅ 提供 alt 文本
<img src="..." alt="描述" />

// ✅ 使用语义化标签
<nav aria-label="主导航">...</nav>

// ✅ 键盘可访问
<button className={focusStyles.ring}>...</button>
```

### 4. 错误处理

```typescript
// ✅ 包裹可能失败的操作
try {
  await riskyOperation();
} catch (error) {
  errorTracker.captureError(error as Error);
}

// ✅ 使用 Error Boundary
const SafeComponent = withErrorBoundary(MyComponent);
```

---

## 版本历史

| 版本 | 日期 | 说明 |
|------|------|------|
| 1.0.0 | 2026-03-02 | P4 完整文档 |
| 0.3.0 | 2026-03-02 | P3 功能增强 |
| 0.2.0 | 2026-03-02 | P2 组件适配 |
| 0.1.0 | 2026-03-02 | P1 数据规范化 |

---

## 支持

如有问题，请联系海蓝技术团队。

**文档最后更新**: 2026年3月2日

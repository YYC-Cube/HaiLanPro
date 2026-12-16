# P2 阶段快速参考指南

**适用于**：海蓝 (HaiLan) 高端私密健康管理 PWA  
**版本**：P2 组件适配更新  
**更新日期**：2026-03-02  

---

## 🎯 核心概念

P2 阶段完成了从**单一字段**到**数组字段**的平滑迁移，支持更丰富的商品展示功能。

### 关键字段对比

| 旧字段 | 新字段 | 用途 |
|--------|--------|------|
| `image: string` | `images: string[]` | 支持多图片画廊 |
| `tag: string` | `tags: string[]` | 支持多标签展示 |
| - | `mainCategory: string` | 主分类标识 |
| - | `isSmart: boolean` | 智能设备标志 |
| - | `material: string[]` | 材质信息 |
| - | `isNew: boolean` | 新品标志 |

---

## 🔄 Fallback 模式（必读）

### 基本模式

```typescript
// ✅ 推荐：优先使用新字段，自动降级
const displayImage = product.images?.[0] || product.image;
const displayTag = product.tags?.[0] || product.tag;
```

### 在组件中使用

```tsx
// 方式 1：提前定义变量（推荐）
function ProductCard({ product }) {
  const displayImage = product.images?.[0] || product.image;
  const displayTag = product.tags?.[0] || product.tag;
  
  return (
    <div>
      <img src={displayImage} alt={product.name} />
      <Badge>{displayTag}</Badge>
    </div>
  );
}

// 方式 2：直接在 JSX 中使用
function ProductCard({ product }) {
  return (
    <div>
      <img src={product.images?.[0] || product.image} alt={product.name} />
      <Badge>{product.tags?.[0] || product.tag}</Badge>
    </div>
  );
}
```

---

## 📝 常见使用场景

### 1. 显示商品主图

```tsx
// ✅ 正确
<img src={product.images?.[0] || product.image} alt={product.name} />

// ❌ 错误：直接使用 images（可能是数组）
<img src={product.images} alt={product.name} />

// ❌ 错误：只使用 image（无法利用新功能）
<img src={product.image} alt={product.name} />
```

### 2. 显示商品标签

```tsx
// ✅ 正确：显示主标签
<Badge>{product.tags?.[0] || product.tag}</Badge>

// ✅ 正确：显示所有标签
{product.tags?.map(tag => (
  <Badge key={tag}>{tag}</Badge>
))}

// ✅ 正确：Fallback 到旧字段
{(product.tags || [product.tag]).map(tag => (
  <Badge key={tag}>{tag}</Badge>
))}
```

### 3. 多图片画廊

```tsx
// ✅ 正确：完整的多图片展示
{product.images?.map((img, index) => (
  <img key={index} src={img} alt={`${product.name} - ${index + 1}`} />
))}

// ✅ 正确：带 Fallback
{(product.images || [product.image]).map((img, index) => (
  <img key={index} src={img} alt={`${product.name} - ${index + 1}`} />
))}
```

### 4. 条件渲染新功能

```tsx
// ✅ 显示新品标志
{product.isNew && <Badge>新品</Badge>}

// ✅ 显示智能设备标志
{product.isSmart && <Badge>智能</Badge>}

// ✅ 显示 AR 支持
{product.arEnabled && <Button>AR 试用</Button>}
```

---

## 🧪 单元测试示例

### 测试 Fallback 逻辑

```typescript
it('应该优先使用 images[0]', () => {
  const product: Product = {
    id: 'test',
    name: '测试商品',
    price: 999,
    rating: 4.5,
    reviewCount: 100,
    image: 'old.jpg',
    images: ['new.jpg'],
    tag: 'old-tag',
    tags: ['new-tag'],
    category: 'CARE' as any,
    isPrivate: false,
    stockStatus: 'in_stock',
  };

  const displayImage = product.images?.[0] || product.image;
  expect(displayImage).toBe('new.jpg');
});

it('应该在 images 不存在时使用 image', () => {
  const product: Product = {
    id: 'test',
    name: '测试商品',
    price: 999,
    rating: 4.5,
    reviewCount: 100,
    image: 'old.jpg',
    tag: 'old-tag',
    category: 'CARE' as any,
    isPrivate: false,
    stockStatus: 'in_stock',
  };

  const displayImage = product.images?.[0] || product.image;
  expect(displayImage).toBe('old.jpg');
});
```

---

## 📦 完整的 Product 类型

```typescript
interface Product {
  // 必填字段
  id: string;
  name: string;
  price: number;
  rating: number;
  reviewCount: number;
  image: string;              // 旧字段，保留兼容
  tag: string;                // 旧字段，保留兼容
  category: ProductCategory;
  isPrivate: boolean;
  stockStatus: 'in_stock' | 'low_stock' | 'out_of_stock';
  
  // 可选字段（基础）
  description?: string;
  features?: string[];
  originalPrice?: number;
  matchScore?: number;
  
  // P1 阶段新增（核心扩展字段）
  images?: string[];          // 多图片支持
  tags?: string[];            // 多标签支持
  mainCategory?: string;      // 主分类
  isSmart?: boolean;          // 智能设备标志
  material?: string[];        // 材质
  isNew?: boolean;            // 新品标志
  compatibility?: string[];   // 兼容性
  boxContent?: string[];      // 包装内容
  cleaningInstructions?: string; // 清洁说明
  arEnabled?: boolean;        // AR 支持
}
```

---

## ✅ 最佳实践检查清单

在编写或修改组件时，请检查：

- [ ] 是否使用了 `Product` 全局类型而非自定义接口？
- [ ] 是否实现了 `displayImage` 和 `displayTag` Fallback 逻辑？
- [ ] 是否考虑了 `images` 和 `tags` 可能不存在的情况？
- [ ] 是否为新功能（如 `isNew`、`isSmart`）添加了 UI 展示？
- [ ] 是否为新代码编写了单元测试？
- [ ] 是否验证了向后兼容性？

---

## 🚨 常见错误

### ❌ 错误 1：直接使用数组字段

```tsx
// ❌ 错误
<img src={product.images} />  // images 是数组，不是字符串！

// ✅ 正确
<img src={product.images?.[0] || product.image} />
```

### ❌ 错误 2：忘记 Fallback

```tsx
// ❌ 错误：旧数据会显示 undefined
<img src={product.images?.[0]} />

// ✅ 正确
<img src={product.images?.[0] || product.image} />
```

### ❌ 错误 3：不处理空数组

```tsx
// ❌ 错误：空数组时会显示 undefined
<img src={product.images[0] || product.image} />

// ✅ 正确：使用可选链
<img src={product.images?.[0] || product.image} />
```

### ❌ 错误 4：重复定义 Product 类型

```tsx
// ❌ 错误：自定义接口
interface ProductItem {
  id: string;
  name: string;
  image: string;
  // ...
}

// ✅ 正确：使用全局类型
import { Product } from '@/types';
```

---

## 📊 P2 阶段关键数据

| 指标 | 值 |
|------|------|
| 适配组件数 | 4 |
| 单元测试数 | 88 |
| 向后兼容性 | 100% |
| 破坏性变更 | 0 |
| 代码覆盖率 | 100% |

---

## 🔗 相关资源

- **完整报告**：`/docs/P2_COMPLETION_REPORT.md`
- **单元测试**：`/src/app/__tests__/p2-component-adaptation.test.tsx`
- **验证脚本**：`/src/scripts/verify-p2.js`
- **类型定义**：`/src/types/index.ts`
- **Mock 数据**：`/src/app/data/mockData.ts`

---

## 💡 快速命令

```bash
# 运行 P2 测试
node /src/scripts/run-p2-tests.js

# 在浏览器控制台验证
# 复制粘贴 /src/scripts/verify-p2.js 的内容
```

---

**保持更新**：本指南随着项目演进持续更新  
**问题反馈**：发现问题请及时报告  
**最后更新**：2026-03-02

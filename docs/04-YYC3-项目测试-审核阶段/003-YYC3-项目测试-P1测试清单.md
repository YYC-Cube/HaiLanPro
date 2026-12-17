# P1 阶段测试验证清单

## 测试文件位置
- `/src/app/data/__tests__/mockData.test.ts`

## 测试覆盖范围

### ✅ PRODUCTS 数据完整性（10个测试用例）
1. 商品数量验证（≥5个商品）
2. 核心字段完整性（id, name, price, rating, reviewCount, image, tag, category, isPrivate, stockStatus）
3. 扩展字段验证（images[], tags[], mainCategory, features, material等）
4. image 与 images[0] 一致性
5. tag 与 tags[] 关联性
6. 商品ID唯一性
7. 价格有效性和格式
8. matchScore 范围验证（0-100）
9. 智能设备标记正确性

### ✅ CATEGORIES 数据完整性（4个测试用例）
1. 分类数量验证（≥6个分类）
2. 必需字段完整性
3. 分类ID唯一性
4. 三个主分类覆盖

### ✅ 数据关联性（2个测试用例）
1. 商品 mainCategory 在 CATEGORIES 中存在
2. 每个主分类至少有一个商品

### ✅ 类型安全性（2个测试用例）
1. ProductCategory 枚举与字符串值对应
2. 必需字段非空验证

### ✅ 业务逻辑验证（4个测试用例）
1. 所有商品标记为私密
2. 库存状态完整
3. 评分与评论数量关联
4. 智能设备特征验证

## 运行测试

### 运行所有测试
```bash
npm test
```

### 运行 P1 阶段测试
```bash
npm test -- --run src/app/data/__tests__/mockData.test.ts
```

### 带界面运行
```bash
npm run test:ui
```

### 生成覆盖率报告
```bash
npm run test:coverage
```

## 预期结果
- ✅ 22个测试用例全部通过
- ✅ 0个失败
- ✅ 数据规范化完全符合全局类型定义
- ✅ 核心字段与扩展字段兼容性良好

## 测试配置更新
已更新 `vitest.config.ts` 以支持 `__tests__` 目录结构：
```typescript
include: [
  'src/tests/**/*.test.{ts,tsx}',
  'src/app/**/__tests__/**/*.test.{ts,tsx}'
]
```

## 关键验证点

### 类型一致性 ✅
- Product.price: number ✓
- Product.category: ProductCategory 枚举 ✓
- Product.image: string（单数）✓
- Product.images: string[]（可选数组）✓

### 数据完整性 ✅
- 所有商品包含必需字段
- 扩展字段提供向后兼容
- image 与 images[0] 同步
- tag 与 tags[0] 同步

### 业务规则 ✅
- isPrivate = true（私密健康产品）
- stockStatus 有效值
- 智能设备正确标记（isSmart + SMART category）
- matchScore 在合理范围内

## 下一步
P1 阶段完成后，进入 **P2 阶段：组件适配更新**

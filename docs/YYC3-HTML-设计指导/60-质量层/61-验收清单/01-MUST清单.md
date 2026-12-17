---
id: qual-must-01
file: 01-MUST清单.md
title: YYC³ 设计标规 — 验收清单 · 必须（MUST）
layer: 60-质量层
dim: 全维
scope: 缺一即为不合格交付的工程基线与六维基线
version: v1.0.0
status: 生效
updated: 2026-12-05
source_of_truth: true
related: [base-master-01, base-modern-01, qual-should-01]
description: 工程基线 12 条 + 六维基线 8 条，逐项可勾选，任一未达标即阻断交付
author: YYC³ Team <admin@0379.email>
tags: [standard, quality, must]
language: zh-CN
---

# YYC³ 设计标规 — 验收清单 · 必须（MUST）

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

---

## 定位

创建新的 YYC³ HTML 页面或评审既有页面时的强制清单；对应指导文档 §13.1，为唯一正本。速查场景用 [03-六维红线速查](03-六维红线速查.md)。

## 规则

**工程基线（12 条，v2.1 延续）**

- [ ] 复制完整 `:root` CSS 变量定义与 `.light` 浅色主题覆写
- [ ] 实现 `toggleTheme()` + `initTheme()` 主题切换，首帧前执行防闪烁
- [ ] 使用 `--accent-v/c/e/r` 色彩体系，禁止硬编码颜色；使用 `var(--font)` 字体栈
- [ ] `<meta viewport>` 移动端适配；`@media (max-width: 768px)` 移动端断点
- [ ] SVG data URI favicon（渐变背景 + 字母）
- [ ] 所有交互元素有 hover 反馈；动画使用 CSS `transition`/`animation`（非 JS 驱动布局属性）
- [ ] 主题键统一 `yyc3:theme`，业务键统一 `yyc3:{domain}:{key}:v1`
- [ ] 图标按钮补 `aria-label`；不写 `user-scalable=no`
- [ ] 所有数字指标具备「目标值 / 实际值 / 达成率」三要素（数据页）
- [ ] 首屏可交互 ≤ 1.5s、DOM 节点 ≤ 3000（见 [../62-性能与安全/01-性能预算.md](../62-性能与安全/01-性能预算.md)）
- [ ] 功能控件使用统一 SVG 图标注册表，emoji 仅用于内容表达
- [ ] 正文对比度 ≥ 4.5:1，图标与背景 ≥ 3:1

**六维基线（8 条，v3.0 新增 · v3.4 补离线）**

- [ ] **动画**：只动 `opacity` / `transform`，并带有 `prefers-reduced-motion` 分支
- [ ] **数据**：先确定图表为解释型还是探索型；渲染器选择匹配数据规模与 a11y 需求
- [ ] **参与**：所有自定义交互控件具备键盘路径和可见焦点；原生元素优先
- [ ] **拖拽**：拖拽功能提供非拖拽替代（按钮 / 两步操作）
- [ ] **空间**：组件内部布局由容器查询驱动，而非全局断点；尺寸由内在内容决定
- [ ] **嵌入**：第三方 / 用户生成内容按「不可信 → iframe sandbox、可信 → Shadow DOM + CSP」分级处理
- [ ] **iframe**：避免同时授予 `allow-scripts` 和 `allow-same-origin`
- [ ] **离线**：离线录入标记 `syncStatus: 'pending'`；静态资源走 SW 缓存、业务数据走 IndexedDB、恢复上传走 Background Sync；冲突按服务端时间戳优先合并

## 反例

- ✕ 抽查式验收（只勾部分项）——清单的意义在于全量。
- ✕ 以「后续再补」放行未达标项——与代码 CI 同级，不做「下次再改」。

## 验收

- [ ] 20 条逐项通过并留存勾选记录
- [ ] 任一为「否」即阻断交付

## 关联

- 下游：[02-SHOULD与MAY清单](02-SHOULD与MAY清单.md)

---

## 变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| ---- | ---- | -------- | ---- |
| v1.0.0 | 2026-12-05 | 分类目录 P0/P1/P2 批次迁移生成 · 六段结构（定位/规则/示例/反例/验收/关联）· 标头标尾统一 | YYC³ Team |

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>

---
id: qual-should-01
file: 02-SHOULD与MAY清单.md
title: YYC³ 设计标规 — 验收清单 · 推荐（SHOULD）与可选（MAY）
layer: 60-质量层
dim: 全维
scope: 推荐项与可选项的分级清单
version: v1.0.0
status: 生效
updated: 2026-12-05
source_of_truth: true
related: [base-master-01, qual-must-01]
description: SHOULD 10 条（骨架 / 持久化 / 枢纽登记）与 MAY 7 条（路由 / 动效 / 高级渲染）
author: YYC³ Team <admin@0379.email>
tags: [standard, quality, should]
language: zh-CN
---

# YYC³ 设计标规 — 验收清单 · 推荐（SHOULD）与可选（MAY）

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

---

## 定位

对应指导文档 §13.2 §13.3。SHOULD 未满足须在交付说明中给出理由；MAY 按项目需要选用，选用后纳入验收。

## 规则

**推荐（SHOULD，10 条）**

- [ ] 侧边栏导航（280px fixed + 搜索 + 分组）
- [ ] 顶栏 sticky + 毛玻璃（`backdrop-filter: blur`）
- [ ] Hero 区域（渐变背景 + 统计数字）
- [ ] 卡片网格（`repeat(auto-fit, minmax(min(280px, 100%), 1fr))`）
- [ ] 数据驱动渲染（JS 数据数组 → DOM 生成）
- [ ] `localStorage` 状态持久化
- [ ] `::selection` 选区颜色自定义；自定义滚动条样式（`::-webkit-scrollbar`）
- [ ] 在 `YYC3-HTML-HUB.html` 登记入口，并在本页保留「返回枢纽」
- [ ] 引入统一的空态、错误态与更新时间标注
- [ ] 排版使用 `clamp()` 流式字号；全高区块使用 `dvh` 系列单位

**可选（MAY，7 条）**

- [ ] Hash 路由（`#section-id`；枢纽支持 `#/page/{id}`）
- [ ] 进度追踪系统；导入 / 导出功能（JSON / CSV）
- [ ] 实时时钟组件；分享功能（`navigator.share`）
- [ ] 卡片入场动画（`fadeUp`）；脉冲动画装饰
- [ ] 大数据量列表使用虚拟滚动 / Web Worker
- [ ] 图表支持降采样与 P50/P90 分位标注
- [ ] View Transitions 同文档转场（特性检测后启用）

## 反例

- ✕ 把 SHOULD 当 MUST 强制到教学演示页——分级失去意义。
- ✕ MAY 选用了虚拟滚动却不验收其降级——选用即纳入验收。

## 验收

- [ ] SHOULD 逐条满足或书面豁免
- [ ] MAY 选用项纳入对应验收

## 关联

- 上游：[01-MUST清单](01-MUST清单.md)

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

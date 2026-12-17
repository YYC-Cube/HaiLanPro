---
file: YYC3-HaiLan-测试策略.md
title: HaiLan Pro 测试策略
description: Vitest 范围、当前测试结果与历史测试文件限制
author: YYC³ Team <admin@0379.email>
version: v1.0.0
created: 2026-12-18
updated: 2026-12-18
status: published
tags: [testing, vitest, hailan]
category: guide
language: zh-CN
audience: developers,qa
complexity: intermediate
---

# HaiLan Pro 测试策略

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

---

## 测试框架与范围

`vitest.config.ts` 使用 jsdom 环境、`src/tests/setup.ts` 作为 setup，当前纳入：

- `src/tests/**/*.test.{ts,tsx}`
- `src/app/**/__tests__/**/*.test.{ts,tsx}`

覆盖率提供 v8 provider 与 text/json/html reporter，但尚未设置最低阈值，也未产出正式覆盖率报告。

## 当前结果（2026-12-18 实测）

```text
npm test -- --run
Test Files  7 passed (7)
Tests       156 passed (156)
```

覆盖内容为 P0 类型统一、P2 组件适配与集成、P3 功能增强、P4 生产就绪配置、收藏与 mockData 数据一致性。多数断言为源码/数据级静态校验，尚无组件渲染快照与端到端测试。

## 本次修复的失败断言

| 文件 | 问题 | 处理 |
| ---- | ---- | ---- |
| `src/app/__tests__/p2-integration.test.tsx:277` | 对 TS 接口 `Product` 做运行时 `toBeDefined` | 改为类型位置使用 |
| `src/app/__tests__/p4-production-ready.test.tsx:18` | 分包断言基于旧的多 chunk 策略 | 对齐当前单一 `vendor` 策略 |
| `src/app/__tests__/p4-production-ready.test.tsx:130` | 性能扣分公式与断言阈值不匹配 | 使用明显超标的性能数据 |
| `src/app/__tests__/p4-production-ready.test.tsx:312` | `1.0` 字符串化为 `1`，sitemap 断言失败 | fixture 改为 `'1.0'` |
| `src/app/data/__tests__/mockData.test.ts:271` | 智能指环缺少互联字段 | 补充 `compatibility` |

## 已排除的历史测试

`src/__tests__/` 下存在 3 个未被 `include` 覆盖的文件：

- `build-validation.test.ts`
- `deployment.test.ts`
- `deployment-status-page.test.tsx`

将其临时纳入后产生 31 个失败断言，原因是这些测试断言 Figma 迁移前的 `vite build` 脚本、`index.html` 内容与细分分包策略。为避免大范围重写快照式断言，本次保持其不纳入默认测试范围，并列入改进建议。

## 建议的演进路径

1. 为关键组件补充 Testing Library 渲染测试（错误边界、路由、支付流程）。
2. 重写或归档 3 个历史测试文件，消除测试盲区。
3. 在 CI 中增加覆盖率阈值，避免“只测常量”的假通过。

## 变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| ---- | ---- | -------- | ---- |
| v1.0.0 | 2026-12-18 | 记录测试范围、实测结果与历史限制 | YYC³ Team |

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>

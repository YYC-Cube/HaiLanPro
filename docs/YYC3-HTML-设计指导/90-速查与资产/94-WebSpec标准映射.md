---
id: asset-webspec-01
file: 94-WebSpec标准映射.md
title: YYC³ 设计标规 — WebSpec 标准映射
layer: 90-速查与资产
dim: 全维
scope: 规范特性 → 本地 WebSpec 规范仓条目的映射索引
version: v1.0.0
status: 生效
updated: 2026-12-05
source_of_truth: true
related: [integ-degrade-02, integ-offline-01, asset-webspec-01]
description: 容器查询/View Transitions/sandbox/Worker/IndexedDB/Service Worker 等特性与 WHATWG/W3C 规范仓的对照
author: YYC³ Team <admin@0379.email>
tags: [reference, webspec, mapping]
language: zh-CN
---

# YYC³ 设计标规 — WebSpec 标准映射

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

---

## 定位

能力裁决查**本地 WebSpec 规范仓**（两仓两治，不依赖在线站点）。本速查卡把本套件引用的浏览器特性映射到仓内分类，仓内共 27 类 547 项目（WebSpec-Web标准 分类收录 35 个 WHATWG/W3C 规范项目）。

## 速查

| 本套件特性 | 用在哪 | 规范归属 | 仓内分类 |
| :-: | --- | --- | :-: |
| Container Queries | 结构层 21/03 | CSS Containment | UI-界面组件 |
| View Transitions | 行为层 32/03 | View Transitions（W3C CG） | UI-界面组件 |
| `:has()` / `color-mix()` / `oklch()` | 结构层 21/04、基础层令牌 | CSS Values / Selectors | UI-界面组件 |
| iframe `sandbox` | 集成层 51/02 | HTML Standard（iframe） | WebSpec-Web标准 |
| Web Worker / OffscreenCanvas | 集成层 51/04 | Workers / HTML | WebSpec-Web标准 |
| postMessage | 集成层 51/05 | HTML（跨文档消息） | WebSpec-Web标准 |
| Service Worker | 集成层 54/01 | Service Workers（W3C） | WebSpec-Web标准 |
| IndexedDB | 集成层 54/02 | Indexed Database API | WebSpec-Web标准 |
| Background Sync | 集成层 54/03 | Background Sync（WICG） | WebSpec-Web标准 |
| Fetch / Streams | 数据层 41/02 | Fetch / Streams | WebSpec-Web标准 |
| URL / URLPattern | 数据层深链协议 | URL / URLPattern | WebSpec-Web标准 |
| Storage（localStorage） | 存储契约 | Storage / Quotas | WebSpec-Web标准 |

## 关联

- 出处：本地仓 `YYC-Cube/personal/YYC3-Knowledge-Base/YYC3-WebSpec-Web标准/README.md`（35 项目分类索引）
- 上游：集成层 [02-浏览器支持矩阵](../50-集成层/53-兼容与降级/02-浏览器支持矩阵.md)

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

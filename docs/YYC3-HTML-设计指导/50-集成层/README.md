---
file: README.md
title: YYC³ 设计标规 — 集成层
description: YYC³ 设计标规 — 集成层
author: YYC³ Team <admin@0379.email>
version: v1.0.0
created: 2026-12-05
updated: 2026-12-05
status: stable
tags: [index, layer, catalog]
category: general
language: zh-CN
audience: developers,architects
complexity: basic
---

# YYC³ 设计标规 — 集成层

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

---

## 层职责

与外部世界的边界：嵌入、枢纽、降级、离线。

## 文件清单

| 文件 | 状态 | 来源 |
| ---- | ---- | ---- |
| [51-嵌入与隔离/01-隔离强度决策.md](51-嵌入与隔离/01-隔离强度决策.md) | ✅ 已生成 | 指导文档 §8.1 §8.2 |
| [51-嵌入与隔离/02-iframe-sandbox.md](51-嵌入与隔离/02-iframe-sandbox.md) | ✅ 已生成 | 指导文档 §8.3 |
| [51-嵌入与隔离/03-ShadowDOM与CSP.md](51-嵌入与隔离/03-ShadowDOM与CSP.md) | ✅ 已生成 | 指导文档 §8.4 |
| [51-嵌入与隔离/04-Worker与OffscreenCanvas.md](51-嵌入与隔离/04-Worker与OffscreenCanvas.md) | ✅ 已生成 | 指导文档 §8.5 |
| [51-嵌入与隔离/05-postMessage通信.md](51-嵌入与隔离/05-postMessage通信.md) | ✅ 已生成 | 指导文档 §8.6 §8.7 |
| [52-多页枢纽HUB/01-四层导航.md](52-多页枢纽HUB/01-四层导航.md) | ✅ 已生成 | 指导文档 §10.1 |
| [52-多页枢纽HUB/02-PAGES注册结构.md](52-多页枢纽HUB/02-PAGES注册结构.md) | ✅ 已生成 | 指导文档 §10.2 §10.3 |
| [52-多页枢纽HUB/03-存储与迁移契约.md](52-多页枢纽HUB/03-存储与迁移契约.md) | ✅ 已生成 | 指导文档 §10.4 |
| [52-多页枢纽HUB/04-深链与断链治理.md](52-多页枢纽HUB/04-深链与断链治理.md) | ✅ 已生成 | 指导文档 §10.5–10.7 |
| [52-多页枢纽HUB/05-枢纽验收清单.md](52-多页枢纽HUB/05-枢纽验收清单.md) | ✅ 已生成 | 指导文档 §10.8 |
| [53-兼容与降级/01-跨维度降级链.md](53-兼容与降级/01-跨维度降级链.md) | ✅ 已生成 | 指导文档 §12 |
| [53-兼容与降级/02-浏览器支持矩阵.md](53-兼容与降级/02-浏览器支持矩阵.md) | ✅ 已生成 | v3.4 |
| [54-离线与同步/01-ServiceWorker缓存.md](54-离线与同步/01-ServiceWorker缓存.md) | ✅ 已生成 | 指导文档 §8.8.1 |
| [54-离线与同步/02-IndexedDB离线数据.md](54-离线与同步/02-IndexedDB离线数据.md) | ✅ 已生成 | 指导文档 §8.8.2 |
| [54-离线与同步/03-BackgroundSync上传.md](54-离线与同步/03-BackgroundSync上传.md) | ✅ 已生成 | 指导文档 §8.8.3 |
| [54-离线与同步/04-OPFS离线文件.md](54-离线与同步/04-OPFS离线文件.md) | ✅ 新增 | 核心技术规划 P1（OPFS 缺失项） |

---

## 变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| ---- | ---- | -------- | ---- |
| v1.1.0 | 2026-12-05 | P1 迁移完成：本层 12 篇正文全部生成（源自指导文档综合版拆分） | YYC³ Team |
| v1.0.0 | 2026-12-05 | 分类目录启动：建立层索引，正文按 P0 → P1 → P2 分批迁移 | YYC³ Team |

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>

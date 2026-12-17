---
id: integ-offline-01
file: 01-ServiceWorker缓存.md
title: YYC³ 设计标规 — Service Worker 缓存
layer: 50-集成层
dim: 离线
scope: 静态资源离线缓存（App Shell）规范
version: v1.0.0
status: 生效
updated: 2026-12-05
source_of_truth: true
related: [base-master-01, integ-offline-02, integ-offline-03]
description: Service Worker 拦截网络请求、缓存 App Shell，实现完全无网状态下页面秒开的规范定义
author: YYC³ Team <admin@0379.email>
tags: [standard, offline, service-worker]
language: zh-CN
---

# YYC³ 设计标规 — Service Worker 缓存

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

---

## 定位

本文件定义「离线可用」六维基线的**静态资源层**：用 Service Worker 缓存 App Shell，解决「完全无网状态下页面能否秒开」的问题。不解决业务数据持久化（见 [02-IndexedDB离线数据](02-IndexedDB离线数据.md)）与网络恢复上传（见 [03-BackgroundSync上传](03-BackgroundSync上传.md)）。

## 规则

| # | 规则 | 判定 |
| :-: | --- | --- |
| R1 | 注册须容错：`navigator.serviceWorker.register('sw.js')` 必须 try-catch；`file://` 下自动跳过（SW 仅 http/https） | 对错可判 |
| R2 | `install` 阶段用 `cache.addAll(ASSETS)` 预缓存壳层，缺任一资源不得进入 `activated` | 对错可判 |
| R3 | `fetch` 阶段 `caches.match` 优先、网络回退（`r || fetch(e.request)`），网络不可达时不抛未捕获异常 | 对错可判 |
| R4 | `CACHE_NAME = '{app}-v{n}'`，内容变更即改名，禁止复用旧缓存名 | 对错可判 |
| R5 | SW 作用域内不缓存用户隐私数据（身份 / 凭证 / 会话），只缓存公开静态壳层 | 对错可判 |

## 示例

```js
// sw.js 核心片段
const CACHE_NAME = 'yyc3-app-v1';
const ASSETS = ['/', '/index.html', '/styles.css', '/app.js'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(ASSETS)));
});

self.addEventListener('fetch', (e) => {
  e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request)));
});
```

## 反例

- ✕ 把 SW 注册写死、无 try-catch：`file://` 下抛错中断页面初始化。
- ✕ 用 `cache.put` 缓存用户鉴权接口响应，导致离线读到他人会话数据。
- ✕ 改版后不升级 `CACHE_NAME`，用户拿到陈旧壳层且无法自愈。

## 验收

- [ ] `file://` 双击打开不报错、不中断（SW 自动跳过）
- [ ] 首次加载后断网刷新，App Shell 秒开（无白屏）
- [ ] 缓存清单仅含公开静态资源，无隐私数据
- [ ] 升级 `CACHE_NAME` 后旧缓存被替换、无陈旧内容

## 关联

- 上游依据：[base-master-01]（六维现代基线 · 离线 Offline）
- 下游影响：[integ-offline-03]（Background Sync 依赖 SW 注册态判断网络）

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

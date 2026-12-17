---
id: integ-embed-04
file: 04-Worker与OffscreenCanvas.md
title: YYC³ 设计标规 — Worker 与 OffscreenCanvas
layer: 50-集成层
dim: 嵌入/枢纽/降级
scope: 计算与渲染移出主线程
version: v1.0.0
status: 生效
updated: 2026-12-05
source_of_truth: true
related: [base-master-01, data-rend-02, integ-embed-05]
description: 密集计算入 Worker；绘制密集图表优先 OffscreenCanvas；Worker 内无 DOM/Cookie/localStorage
author: YYC³ Team <admin@0379.email>
tags: [standard, embed, worker]
language: zh-CN
---

# YYC³ 设计标规 — Worker 与 OffscreenCanvas

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

---

## 定位

计算密集型组件的隔离与性能方案：逻辑与渲染分离，主线程只接收结果。

## 规则

| # | 规则 | 判定 |
| :-: | --- | --- |
| R1 | 聚合、分位、排序、异常检测等密集计算放入 Worker，主线程只接收结果对象 | 对错可判 |
| R2 | 绘制密集图表优先 OffscreenCanvas，把渲染也移出主线程 | 对错可判 |
| R3 | Worker 内无法访问 DOM、Cookie 和 `localStorage`——需要的数据通过 `postMessage` 传入 | 对错可判 |
| R4 | Worker 代码以 Blob / data URI 内联注册，保持单文件零外部引用 | 对错可判 |

## 示例

```js
var workerCode = `
self.onmessage = function (e) {
  var rows = e.data.rows, key = e.data.key;
  var map = Object.create(null);
  for (var i = 0; i < rows.length; i++) {
    var k = rows[i][key];
    map[k] = (map[k] || 0) + 1;
  }
  self.postMessage(map);
};`;
var worker = new Worker(URL.createObjectURL(new Blob([workerCode], { type: 'text/javascript' })));
worker.onmessage = function (e) { renderBars(e.data); };
worker.postMessage({ rows: rows, key: 'cat' });
```

## 反例

- ✕ Worker 里访问 `document`——直接抛错。
- ✕ 密集计算留在主线程——单次任务 > 50ms 触发长任务告警。

## 验收

- [ ] > 50ms 计算全部在 Worker
- [ ] Worker 零 DOM / Cookie / localStorage 访问
- [ ] Worker 代码内联、单文件约束不破

## 关联

- 上游：数据层 [04-大数据量渲染](../../40-数据层/41-数据链路与选型/04-大数据量渲染.md)
- 下游：[05-postMessage通信](05-postMessage通信.md)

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

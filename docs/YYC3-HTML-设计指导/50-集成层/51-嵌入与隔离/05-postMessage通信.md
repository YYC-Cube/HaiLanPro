---
id: integ-embed-05
file: 05-postMessage通信.md
title: YYC³ 设计标规 — postMessage 通信
layer: 50-集成层
dim: 嵌入/枢纽/降级
scope: 跨域消息的来源与结构双重校验
version: v1.0.0
status: 生效
updated: 2026-12-05
source_of_truth: true
related: [base-master-01, integ-hub-01]
description: 跨域数据交换统一走 postMessage；接收端必须校验 origin 与消息结构；嵌入红线四条
author: YYC³ Team <admin@0379.email>
tags: [standard, embed, postmessage]
language: zh-CN
---

# YYC³ 设计标规 — postMessage 通信

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

---

## 定位

跨域 iframe 与主页面之间的数据交换，统一走 `postMessage`，**不依赖共享全局变量或直接 DOM 操作**。

## 规则

| # | 规则 | 判定 |
| :-: | --- | --- |
| R1 | 发送端指定目标 origin（不传 `*`） | 对错可判 |
| R2 | 接收端校验 `e.origin` 白名单 | 对错可判 |
| R3 | 接收端校验消息结构（`type` 为 string、payload 存在） | 对错可判 |
| R4 | 嵌入红线：Shadow DOM 不等于沙箱；用户上传组件不得未隔离注入；不给 iframe 同时授 `allow-scripts + allow-same-origin`；不可信→sandbox、可信→Shadow+CSP、密集→Worker | 对错可判 |

## 示例

```js
/* 父页面发送 */
iframe.contentWindow.postMessage(
  { type: 'filter', payload: { cat: 'ops' } }, 'https://trusted.example.com');

/* 接收端（双重校验） */
window.addEventListener('message', function (e) {
  if (e.origin !== 'https://trusted.example.com') return; // 来源校验
  if (!e.data || typeof e.data.type !== 'string') return; // 结构校验
  // 处理消息
});
```

## 反例

- ✕ `postMessage(msg, '*')`——消息可被任意域截获。
- ✕ 接收端不校验 `type` 直接执行——恶意结构注入。

## 验收

- [ ] origin 与结构双重校验全量覆盖
- [ ] 嵌入红线四条通过

## 关联

- 上游：[02-iframe-sandbox](02-iframe-sandbox.md)
- 下游：[../52-多页枢纽HUB/01-四层导航.md](../52-多页枢纽HUB/01-四层导航.md)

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

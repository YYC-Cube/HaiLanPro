---
id: integ-embed-03
file: 03-ShadowDOM与CSP.md
title: YYC³ 设计标规 — ShadowDOM 与 CSP
layer: 50-集成层
dim: 嵌入/枢纽/降级
scope: 可信组件封装与内容安全策略基线
version: v1.0.0
status: 生效
updated: 2026-12-05
source_of_truth: true
related: [base-master-01, integ-embed-04]
description: closed Shadow DOM 封装内部 DOM；CSP 限 script-src、禁 unsafe-eval/inline
author: YYC³ Team <admin@0379.email>
tags: [standard, embed, csp]
language: zh-CN
---

# YYC³ 设计标规 — ShadowDOM 与 CSP

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

---

## 定位

可信内部组件用 Web Component + closed Shadow DOM 封装 DOM 与样式，配套 CSP 基线限制脚本来源。

## 规则

| # | 规则 | 判定 |
| :-: | --- | --- |
| R1 | 组件内部样式封闭于 Shadow DOM；主题颜色走继承变量（`var(--accent-v)`），不在 Shadow 内硬编码 | 对错可判 |
| R2 | CSP：`script-src 'self'`，禁 `unsafe-eval`；`unsafe-inline` 仅样式层按需评估（单文件内联样式例外），脚本层不放开 | 对错可判 |
| R3 | `object-src 'none'`、`base-uri 'none'`、`frame-src` 白名单精确到受信域 | 对错可判 |
| R4 | Cookie `HttpOnly` + `SameSite=Strict`（部署侧配合） | 对错可判 |

## 示例

```js
class Yyc3Metric extends HTMLElement {
  constructor() {
    super();
    var shadow = this.attachShadow({ mode: 'closed' }); // 外部不可查内部 DOM
    shadow.innerHTML = '<style>/* 组件样式封闭 */</style><div class="metric"></div>';
  }
}
customElements.define('yyc3-metric', Yyc3Metric);
```

```
Content-Security-Policy:
  default-src 'self';
  script-src 'self';
  style-src 'self' 'unsafe-inline';
  object-src 'none';
  base-uri 'none';
  frame-src 'self' https://trusted.example.com;
```

## 反例

- ✕ 脚本 CSP 放开 `unsafe-inline`——XSS 防线形同虚设。
- ✕ Shadow 组件内硬编码色值——主题切换脱节。

## 验收

- [ ] CSP 基线四条落地
- [ ] Shadow 组件颜色走继承变量

## 关联

- 下游：[04-Worker与OffscreenCanvas](04-Worker与OffscreenCanvas.md)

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

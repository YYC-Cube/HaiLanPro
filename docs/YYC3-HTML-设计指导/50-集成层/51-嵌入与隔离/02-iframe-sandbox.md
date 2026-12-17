---
id: integ-embed-02
file: 02-iframe-sandbox.md
title: YYC³ 设计标规 — iframe sandbox 约束
layer: 50-集成层
dim: 嵌入/枢纽/降级
scope: 最小权限四规则
version: v1.0.0
status: 生效
updated: 2026-12-05
source_of_truth: true
related: [base-master-01, integ-embed-03]
description: 权限最小化、禁止 allow-scripts+allow-same-origin 组合、title 必配、通信走 postMessage
author: YYC³ Team <admin@0379.email>
tags: [standard, embed, iframe]
language: zh-CN
---

# YYC³ 设计标规 — iframe sandbox 约束

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

---

## 定位

不可信第三方内容嵌入的唯一方案，四条约束缺一不可。

## 规则

| # | 规则 | 说明 |
| :-: | --- | --- |
| R1 | 权限最小化 | 只开放功能必需 token；默认无权限即为纯静态沙箱 |
| R2 | 禁止组合 | `allow-scripts` 与 `allow-same-origin` 不得同时授予，否则内嵌脚本可自行移除 sandbox |
| R3 | 标题可读 | `iframe` 必须带 `title`，供读屏识别用途 |
| R4 | 通信受控 | 跨域数据统一走 `postMessage` 并校验来源（见 [05-postMessage通信](05-postMessage通信.md)） |

## 示例

```html
<!-- 最小权限原则：能不给的能力就不给 -->
<iframe
  sandbox="allow-forms allow-popups"
  src="https://trusted.example.com/embed"
  title="第三方报表嵌入">
</iframe>
```

## 反例

- ✕ `sandbox="allow-scripts allow-same-origin"`——沙箱可被内嵌脚本自行解除，等于没沙箱。
- ✕ 无 `title` 的 iframe——读屏播报「frame」无语义。

## 验收

- [ ] 四条约束逐条通过
- [ ] 生产环境 iframe 全部带 sandbox 与 title

## 关联

- 下游：[03-ShadowDOM与CSP](03-ShadowDOM与CSP.md)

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

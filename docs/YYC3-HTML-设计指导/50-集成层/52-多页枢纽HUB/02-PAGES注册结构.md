---
id: integ-hub-02
file: 02-PAGES注册结构.md
title: YYC³ 设计标规 — PAGES 注册结构与新增交互
layer: 50-集成层
dim: 嵌入/枢纽/降级
scope: 注册数据结构与五条校验规则
version: v1.0.0
status: 生效
updated: 2026-12-05
source_of_truth: true
related: [base-master-01, integ-hub-03]
description: PAGES[] 十一字段契约与「添加页面」表单的五条校验
author: YYC³ Team <admin@0379.email>
tags: [standard, hub, registry]
language: zh-CN
---

# YYC³ 设计标规 — PAGES 注册结构与新增交互

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

---

## 定位

页面登记的唯一数据契约是 `PAGES[]` 数组；新增页面走「添加页面」表单，五条校验拦截非法输入。

## 规则

**R1 注册字段（11 项）**

| 字段 | 说明 |
| :-: | --- |
| `id` | 唯一键（自定义页自动生成 `p-{timestamp}`） |
| `title` / `path` | 必填：显示名称 / 相对路径或 http(s) 地址 |
| `cat` / `icon` / `desc` / `tags` | 分类 key / emoji / 说明 / 检索标签 |
| `target` / `order` / `custom` / `updatedAt` | blank\|self / 排序权重 / 用户新增标记 / 时间戳 |

**R2 新增校验（五条）**

| 规则 | 失败处理 |
| :-: | -------- |
| 必填：名称、路径非空 | 输入框标红 + 聚焦 |
| 协议白名单：相对路径、`http(s)://`、`#`、`mailto:` | 拒绝 `javascript:` |
| 去重：同路径已登记提示 | 「该路径已存在，是否编辑？」 |
| 自引用：不允许指向枢纽自身 | 「无需登记本页」 |
| 路径规范化：去首尾空格、反斜杠转 `/` | 自动修正 |

## 示例

```js
var PAGES = [{
  id: 'p-kb-base', title: 'YYC³ 知识库',
  path: 'YYC3-KNOWLEDGE-BASE.html', cat: 'knowledge', icon: '📚',
  desc: '项目知识资产总入口', tags: ['知识库', '检索'],
  target: 'blank', order: 10, custom: false,
  updatedAt: '2026-11-27T09:30:00+08:00'
}];
```

## 反例

- ✕ 接受 `javascript:` 伪协议路径——XSS 注入面。
- ✕ 自定义页无 `custom` 标记——导入导出无法区分内置种子。

## 验收

- [ ] 11 字段契约完整
- [ ] 五条校验逐条可触发并给出正确提示

## 关联

- 下游：[03-存储与迁移契约](03-存储与迁移契约.md)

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

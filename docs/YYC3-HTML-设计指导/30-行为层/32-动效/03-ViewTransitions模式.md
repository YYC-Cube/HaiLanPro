---
id: behav-anim-03
file: 03-ViewTransitions模式.md
title: YYC³ 设计标规 — View Transitions 模式
layer: 30-行为层
dim: 参与/动画
scope: 同文档切换与跨文档导航
version: v1.0.0
status: 生效
updated: 2026-12-05
source_of_truth: true
related: [base-master-01, behav-anim-04]
description: startViewTransition SPA 切换；@view-transition 跨文档；blocking=render 防动画抢跑
author: YYC³ Team <admin@0379.email>
tags: [standard, animation, view-transitions]
language: zh-CN
---

# YYC³ 设计标规 — View Transitions 模式

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

---

## 定位

View Transitions 是主题 / 语言切换、仪表盘 ↔ 详情整页过渡的首选平台能力；不引入动画库。

## 规则

| # | 场景 | 规范 |
| :-: | ---- | ---- |
| R1 | 同文档 SPA 切换 | `document.startViewTransition(() => updateDOM())`；不支持则同步切换（现状即降级） |
| R2 | 跨文档导航 | 参与转场的页面加 `@view-transition { navigation: auto }` |
| R3 | reduced-motion | `@media (prefers-reduced-motion: reduce) { @view-transition { navigation: none } }` |

**典型故障与解法**：跨文档转场「新页面还没准备好，动画已经开始」。解法：

1. 对影响首屏布局的 `<script>` 加 `blocking="render"`；
2. 对需等待的 DOM 用 `<link rel="expect" href="#element-id" blocking="render">`；
3. 只封堵首屏关键资源，不封堵第三方加载器。

## 示例

```js
document.startViewTransition(function () { updateDOM(); });
```

```css
@view-transition { navigation: auto; }
@media (prefers-reduced-motion: reduce) {
  @view-transition { navigation: none; }
}
```

```html
<script type="module" blocking="render">
  document.documentElement.dataset.theme = localStorage.getItem('theme') || 'light';
</script>
```

## 反例

- ✕ 转场回调里做异步 fetch——旧快照残影。
- ✕ 封堵全部第三方脚本——加载被拖慢。

## 验收

- [ ] 主题 / 语言切换走 View Transitions（不支持时同步切换）
- [ ] 跨文档转场无「未准备好即动画」故障
- [ ] reduced-motion 下转场关闭

## 关联

- 下游：[04-门控与降级](04-门控与降级.md)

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

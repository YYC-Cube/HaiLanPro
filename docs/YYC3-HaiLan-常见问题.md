---
file: YYC3-HaiLan-常见问题.md
title: HaiLan Pro 常见问题
description: 白屏、组件导入、路由、构建与 CI 问题的排查路径
author: YYC³ Team <admin@0379.email>
version: v1.0.0
created: 2026-12-18
updated: 2026-12-18
status: published
tags: [faq, troubleshooting, hailan]
category: guide
language: zh-CN
audience: developers
complexity: basic
---

# HaiLan Pro 常见问题

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

---

## 页面显示「页面加载失败」

先看浏览器控制台组件栈：React 会给出 `Check your code at X.tsx:N` 与出错组件名。常见原因：

1. 导入项为对象而非组件（CJS/ESM 互操作）；
2. 命名导出与默认导出不匹配；
3. 动态加载失败被 `lazyNamed` 捕获后渲染兜底。

本次已修复 `react-slick` 的情况：`src/app/pages/home/components/ContentFeed.tsx:7` 与 `src/app/pages/product/components/ProductGallery.tsx:7` 均改为取 `(SliderModule as any).default ?? SliderModule`。

## 为什么 `react-slick` 导入会变成对象

`react-slick@0.31.0` 是 CommonJS 包，Vite 预构建产物以 `export default require_lib()` 暴露整个 `exports` 对象；运行时 `typeof Slider === 'object'`，真正组件在 `Slider.default`。修复应在导入处做兼容，不要修改 `node_modules`。

## 白屏与 React 版本

历史问题由 React 18.3.x 调度器内部 API 变更引发，当前已固定 React/react-dom 18.2.0，并在 `vite.config.ts` 中通过 `resolve.dedupe` + `pnpm.overrides` 保证单实例。不要为 React 添加显式 alias，否则会破坏 CJS→ESM 互操作。

## 深链与登出异常

路由使用 `MemoryRouter`，地址栏不反映内部路径。`src/app/context/UserContext.tsx:85` 的 `window.location.href = '/welcome'` 与该模型不一致，可能导致返回行为异常；建议改用 `useNavigate`。详见改进建议。

## 构建提示 vendor 超过 1000 kB

当前 `manualChunks` 有意将所有 `node_modules` 合并为单一 `vendor`，警告不影响构建成功。若需优化，优先按路由做动态导入，而不是拆分大量小 chunk。

## Dependabot CI 失败

远程失败运行 `50073290338` 的根因是 Dependabot 同时扫描 `/.figma/backup`（无 lockfile），叠加依赖被锁文件约束无法升级到安全版本。仓库新增 `.github/dependabot.yml` 将范围限制为根目录；本地无需执行清理，提交推送后由 GitHub 重跑验证。

## 变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| ---- | ---- | -------- | ---- |
| v1.0.0 | 2026-12-18 | 汇总本次治理中确认的故障模式 | YYC³ Team |

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>

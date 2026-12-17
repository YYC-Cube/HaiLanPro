---
file: YYC3-HaiLan-项目总览.md
title: HaiLan Pro 项目总览
description: 项目定位、技术栈、目录分层与运行入口概览
author: YYC³ Team <admin@0379.email>
version: v1.1.0
created: 2026-12-18
updated: 2026-12-18
status: published
tags: [overview, architecture, hailan]
category: guide
language: zh-CN
audience: developers,managers
complexity: basic
---

# HaiLan Pro 项目总览

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

---

## 项目定位

HaiLan Pro（`hailan-pro-prototype`）是面向 Figma Make 环境的私密健康管理 PWA 原型。业务覆盖 CARE（身心关爱）、PLAY（愉悦探索）、SMART（智感科技）三大逻辑，包含商品、分类、购物车、结算、问卷、社区、AI 助手、AR 体验与后台管理页面。

隐私设计体现为：全局模糊与伪装屏（`PrivacyContext`）、浏览器端 AES-256-GCM 加密（`src/lib/crypto.ts`）、匿名 DID 与零知识证明模块（`src/lib/zkproof.ts`，自研 Schnorr Sigma 实现）。IPFS 与支付链路在当前原型中以本地/模拟方式实现，不等同于生产级服务。

## 技术栈

| 层次 | 选型 | 证据 |
| ---- | ---- | ---- |
| 运行时 | React 18.2.0 | `package.json` |
| 构建 | Vite 8.4.4 + `@vitejs/plugin-react` | `package.json`、`vite.config.ts` |
| 样式 | Tailwind CSS 4.1.12 | `package.json`、`vite.config.ts` |
| 路由 | react-router 7.18.5 + MemoryRouter | `src/app/components/routing/CustomRouter.tsx` |
| 组件 | MUI 6.4、Radix UI、lucide-react、framer-motion | `package.json` |
| 测试 | Vitest 4.1.12 + jsdom + Testing Library | `vitest.config.ts` |
| 后端 | Supabase Edge Function `make-server` | `src/lib/supabase.ts`、`src/config/app.config.ts` |
| 包管理 | pnpm 10.34.3，Node.js 22 | `.mise.toml` |

## 目录分层

```
src/
├── main.tsx                 浏览器入口
├── app/
│   ├── App.tsx              路由、Provider、错误边界
│   ├── pages/               15 个业务域页面
│   ├── components/          ui/、design-system/、layout/ 等组件族
│   ├── context/             User / Cart / Privacy / Payment
│   ├── services/            前端模拟服务（收藏、评价、物流、支付）
│   └── data/                静态商品与交易数据
├── lib/                     加密、ZK、WebAuthn、Supabase、Service Worker
├── services/                API client、医疗记录、AI、DID、支付
├── config/                  应用配置
├── types/                   共享类型
└── tests/                   单元测试与 setup
```

本地 Deno 函数目录已按用户决定删除（评估确认对构建与测试无影响）；前端通过 `utils/supabase/info` 与 `@supabase/supabase-js` 连接远程服务。`public/` 存放品牌图片与 PWA 资源。

## 运行方式

```bash
pnpm install
pnpm dev          # http://localhost:8443，端口由 PORT 覆盖
pnpm test -- --run
pnpm build
```

## 变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| ---- | ---- | -------- | ---- |
| v1.0.0 | 2026-12-18 | 基于源码扫描建立项目总览 | YYC³ Team |
| v1.1.0 | 2026-12-18 | 同步本地 Deno 函数目录删除 | YYC³ Team |

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>

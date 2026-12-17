---
file: README.md
title: HaiLan Pro — 隐私优先的健康管理 PWA
description: React + Vite + Figma Make 构建的 HaiLan Pro 双语项目说明与开发者入口
author: YYC³ Team <admin@0379.email>
version: v1.1.0
created: 2026-12-18
updated: 2026-12-18
status: published
tags: [hailan, pwa, privacy, react, figma-make]
category: project
language: zh-CN
audience: developers,users,contributors
complexity: basic
---

# HaiLan Pro — 隐私优先的健康管理 PWA

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

---

<p align="center">
  <img src="./public/yyc3-family.png" alt="YYC³ Family" />
</p>

[![CI](https://github.com/YYC-Cube/YYC3-HaiLanPro/actions/workflows/ci.yml/badge.svg)](https://github.com/YYC-Cube/YYC3-HaiLanPro/actions/workflows/ci.yml)
[![Version](https://img.shields.io/badge/version-0.0.1-blue)](./package.json)
[![License: MIT](https://img.shields.io/badge/license-MIT-green)](./LICENSE)

| 技术栈 | 质量 | 社区 |
| ---- | ---- | ---- |
| ![React 18.2](https://img.shields.io/badge/React-18.2-61DAFB) ![Vite 8](https://img.shields.io/badge/Vite-8.4-646CFF) ![Tailwind 4](https://img.shields.io/badge/Tailwind-4.1-38BDF8) ![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6) | ![Tests 156 passed](https://img.shields.io/badge/tests-156%20passed-brightgreen) ![Docs published](https://img.shields.io/badge/docs-published-blue) | [![Contributing](https://img.shields.io/badge/contributing-guide-orange)](./CONTRIBUTING.md) [![Code of Conduct](https://img.shields.io/badge/conduct-included-purple)](./CODE_OF_CONDUCT.md) [![Security](https://img.shields.io/badge/security-policy-red)](./SECURITY.md) |

---

## 中文

### 项目简介

HaiLan Pro 是面向 Figma Make 环境的私密健康管理原型，围绕 **CARE 身心关爱 / PLAY 愉悦探索 / SMART 智感科技** 三条主线组织商品、问卷、社区、AI 助手与 AR 体验。前端采用隐私优先设计：浏览器端 AES-256-GCM 加密、PBKDF2 密钥派生、匿名 DID 与零知识证明模块，并通过 `PrivacyContext` 提供全局模糊与伪装屏。

> 说明：当前为原型阶段，IPFS 与支付链路以本地模拟为主；本地 Deno 函数目录已按用户决定删除，前端仅通过 `@supabase/supabase-js` 连接远程服务。

### 快速开始

环境：Node.js 22、pnpm 10.34.3（见 `.mise.toml`）。

```bash
pnpm install
pnpm dev            # http://localhost:8443
pnpm test -- --run  # 7 files / 156 tests
pnpm build
```

### 架构一瞥

```mermaid
flowchart LR
  subgraph Entry
    A[index.html] --> B[src/main.tsx]
    B --> C[src/app/App.tsx]
  end
  subgraph Runtime
    C --> D[CustomRouter / MemoryRouter]
    C --> E[User · Cart · Privacy · Payment]
    C --> F[38 Routes + ErrorBoundary]
  end
  subgraph Modules
    F --> G[pages / components]
    G --> H[app/services 本地模拟]
    G --> I[src/services 后端服务]
    I --> J[lib/crypto · zkproof · supabase]
  end
```

### 文档导航

| 文档 | 说明 |
| ---- | ---- |
| [项目总览](./docs/YYC3-HaiLan-项目总览.md) | 定位、技术栈与目录 |
| [架构说明](./docs/YYC3-HaiLan-架构说明.md) | 启动链路、依赖与数据流 |
| [快速开始](./docs/YYC3-HaiLan-快速开始.md) | 环境与常用命令 |
| [测试策略](./docs/YYC3-HaiLan-测试策略.md) | 测试范围与实测结果 |
| [部署运维](./docs/YYC3-HaiLan-部署运维.md) | Figma Sites、CI 与回滚 |
| [常见问题](./docs/YYC3-HaiLan-常见问题.md) | 故障排查 |
| [审核报告](./docs/YYC3-HaiLan-审核报告.md) | 本次治理结论 |
| [改进建议](./docs/YYC3-HaiLan-改进建议.md) | 分优先级后续项 |
| [文档索引](./docs/README.md) | 全部项目文档入口 |

### 社区与许可

- [贡献指南](./CONTRIBUTING.md) · [行为准则](./CODE_OF_CONDUCT.md) · [安全政策](./SECURITY.md)
- 本项目采用 [MIT License](./LICENSE)。

<p align="center">
  <img src="./public/README.png" alt="HaiLan Pro 界面预览" />
</p>

---

## English

### Overview

HaiLan Pro is a privacy-first health management prototype built for Figma Make. Its product model is organized around **CARE / PLAY / SMART**, covering catalog, quiz, community, AI assistant and AR experiences. Privacy features include browser-side AES-256-GCM encryption, PBKDF2 key derivation, anonymous DID and zero-knowledge proof modules, plus a global blur/camouflage layer driven by `PrivacyContext`.

> Note: this is a prototype. IPFS and payment flows are currently simulated. The local Deno function directory was removed per the user's decision; the frontend talks to remote services only via `@supabase/supabase-js`.

### Quick start

Requirements: Node.js 22 and pnpm 10.34.3 (see `.mise.toml`).

```bash
pnpm install
pnpm dev            # http://localhost:8443
pnpm test -- --run  # 7 files / 156 tests
pnpm build
```

### Architecture

The browser entry `src/main.tsx` mounts `src/app/App.tsx`, which wires the error boundary, `MemoryRouter`, four context providers and 38 lazy-loaded routes. Pages consume reusable UI/design-system components, front-end simulated services and backend services that delegate to `lib/` utilities. See [Architecture](./docs/YYC3-HaiLan-架构说明.md) for the full diagram and data flow.

### Documentation

| Document | Purpose |
| ---- | ---- |
| [Overview](./docs/YYC3-HaiLan-项目总览.md) | Positioning, stack and layout |
| [Architecture](./docs/YYC3-HaiLan-架构说明.md) | Boot chain, dependencies and data flow |
| [Quick start](./docs/YYC3-HaiLan-快速开始.md) | Setup and common commands |
| [Testing](./docs/YYC3-HaiLan-测试策略.md) | Scope and verified results |
| [Deployment](./docs/YYC3-HaiLan-部署运维.md) | Figma Sites, CI and rollback |
| [FAQ](./docs/YYC3-HaiLan-常见问题.md) | Troubleshooting |
| [Audit report](./docs/YYC3-HaiLan-审核报告.md) | Governance conclusions |
| [Recommendations](./docs/YYC3-HaiLan-改进建议.md) | Prioritized follow-ups |
| [Docs index](./docs/README.md) | Full documentation entry |

### Community & license

- [Contributing](./CONTRIBUTING.md) · [Code of Conduct](./CODE_OF_CONDUCT.md) · [Security Policy](./SECURITY.md)
- Released under the [MIT License](./LICENSE).

## 变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| ---- | ---- | -------- | ---- |
| v1.0.0 | 2026-12-18 | 建立双语 README、徽章体系与可视化架构 | YYC³ Team |
| v1.1.0 | 2026-12-18 | 同步本地 Deno 函数目录删除说明 | YYC³ Team |

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>

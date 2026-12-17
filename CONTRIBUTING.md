---
file: CONTRIBUTING.md
title: HaiLan Pro 贡献指南
description: 本地开发、提交规范、测试与 Pull Request 流程
author: YYC³ Team <admin@0379.email>
version: v1.0.0
created: 2026-12-18
updated: 2026-12-18
status: published
tags: [community, contributing, workflow]
category: guide
language: zh-CN
audience: developers,contributors
complexity: basic
---

# HaiLan Pro 贡献指南

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

---

## 快速开始

环境要求：Node.js 22、pnpm 10.34.3（见 `.mise.toml`）。

```bash
pnpm install
pnpm dev          # http://localhost:8443
pnpm test -- --run
pnpm build
```

开发服务器使用 `vite.figma.config.ts`，端口由 `PORT` 指定，默认 8443。

## 分支与提交

- 从 `main` 切出简短命名的分支，例如 `fix/contentfeed-slider-import`、`docs/readme-badges`。
- 提交信息使用约定式前缀：`feat:`、`fix:`、`docs:`、`test:`、`chore(deps):`。
- 一个提交只解决一个问题；避免提交构建产物、密钥或真实用户数据。

## 测试与构建要求

- 单元测试位于 `src/tests/`、`src/app/**/__tests__/`；提交前必须执行 `pnpm test -- --run` 并全部通过。
- `src/__tests__/` 下三个历史快照测试暂未纳入 vitest 范围，原因见 `docs/YYC3-HaiLan-改进建议.md`。
- 生产构建必须执行 `pnpm build`；CI 在 Pull Request 与 `main` 推送时自动执行安装、测试与构建。

## Pull Request 清单

1. 描述问题、根因与验证方式。
2. 关联对应 Issue；包含截图或日志（脱敏后）。
3. 通过 CI；如有失败，说明修复过程。
4. 更新相关文档与变更历史。
5. 不引入新的密钥、令牌或隐私数据。

## 问题反馈

提交 Issue 时请提供复现步骤、期望行为、实际行为、运行环境与相关日志。安全问题不要公开提交，按 [SECURITY.md](./SECURITY.md) 私下报告。

---

## 变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| ---- | ---- | -------- | ---- |
| v1.0.0 | 2026-12-18 | 首次建立贡献流程与 PR 清单 | YYC³ Team |

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>

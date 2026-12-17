---
file: YYC3-HaiLan-部署运维.md
title: HaiLan Pro 部署运维
description: Figma Sites 发布、CI 验证与回滚操作
author: YYC³ Team <admin@0379.email>
version: v1.1.0
created: 2026-12-18
updated: 2026-12-18
status: published
tags: [deployment, ci, operations]
category: guide
language: zh-CN
audience: developers,maintainers
complexity: intermediate
---

# HaiLan Pro 部署运维

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

---

## 部署模型

当前原型以 Figma Sites 为主要发布渠道；仓库中无 Dockerfile、`vercel.json` 或 `netlify.toml`。构建配置有两层：

- `vite.config.ts`：相对路径 `base: './'`、React dedupe、单一 `vendor` chunk、terser 压缩；
- `vite.figma.config.ts`：在其上叠加 Figma 资源、站点元数据、错误回放与 HMR 兜底插件。

## 发布流程

```bash
pnpm install --frozen-lockfile
pnpm test -- --run
./scripts/verify-deployment.sh
pnpm build
pnpm preview
```

在 Figma Make 中使用 Share → Publish to Figma Sites；仓库 CI（`.github/workflows/ci.yml`）在 PR 与 `main` 推送时自动执行安装、测试、构建，并上传 `dist/` 产物。

## CI 与 Dependabot

- CI：Node 22 + pnpm 10.34.3，`pnpm install --frozen-lockfile` → `pnpm test -- --run` → `pnpm build`。
- Dependabot：`.github/dependabot.yml` 将扫描范围限定为根目录 `/`，避免历史失败中 `/.figma/backup` 缺少 lockfile 导致的 `unknown_error`。
- 远程最近一次失败运行：`50073290338`，错误为 `Dependabot encountered 8 errors`，涉及 `react-router`、`terser`、`vitest` 等；日志显示 `VulnerabilityAuditor: missing lockfile` 与 `pnpm refused to pin`。

本次变更尚未推送到远端，因此未触发远程 CI 重跑；提交推送后由 GitHub 自动验证。

## 回滚

1. 定位上一个绿色构建的提交；
2. 回退发布端所使用的提交或重新构建该提交；
3. 重新运行测试与构建，确认预览页无错误边界提示；
4. 在会话日志中记录回滚原因与验证结果。

## 运行时提醒

本地 `supabase/functions/` 已删除；前端仅通过远程 Edge Function URL 调用服务。后端源码不再随本仓库发布，服务端安全与部署需独立管理。

## 变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| ---- | ---- | -------- | ---- |
| v1.0.0 | 2026-12-18 | 建立部署、CI 与回滚说明 | YYC³ Team |
| v1.1.0 | 2026-12-18 | 同步本地函数目录删除与服务端独立管理说明 | YYC³ Team |

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>

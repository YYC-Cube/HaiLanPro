---
file: SECURITY.md
title: HaiLan Pro 安全政策
description: 漏洞报告渠道、响应时限与敏感数据处理约定
author: YYC³ Team <admin@0379.email>
version: v1.1.0
created: 2026-12-18
updated: 2026-12-18
status: published
tags: [security, disclosure, policy]
category: policy
language: zh-CN
audience: developers,users,contributors
complexity: basic
---

# HaiLan Pro 安全政策

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

---

## 支持范围

当前 `0.0.x` 为原型阶段，仅 `main` 分支获得安全修复。已归档的阶段报告与 `.figma/backup/` 快照不在支持范围内。

## 报告漏洞

请通过 <admin@0379.email> 私下报告，并在邮件中提供：

- 影响范围与复现步骤；
- 环境、版本与必要日志（请脱敏）；
- 建议的修复方式（如有）。

请勿在公开 Issue、Pull Request 或社区讨论中披露未修复漏洞。我们会在 3 个工作日内确认收到，7 个工作日内给出初步结论，修复发布后与报告者协调披露时间。

## 数据处理约定

- 项目前端按隐私优先设计；真实用户的健康数据、密钥、令牌不得写入仓库、测试夹具或日志。
- Supabase 相关 Secret 仅在部署环境配置；仓库内不得出现真实值。
- 本地 Edge Function 源码目录已删除；前端仅连接远程服务，服务端安全与部署状态需在服务端独立评估。

## 依赖安全

Dependabot 仅扫描根目录 `package.json` / `pnpm-lock.yaml`（见 `.github/dependabot.yml`）；CI 在每次推送与 PR 执行安装、测试与构建。

---

## 变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| ---- | ---- | -------- | ---- |
| v1.0.0 | 2026-12-18 | 首次建立漏洞报告与数据处理政策 | YYC³ Team |
| v1.1.0 | 2026-12-18 | 同步本地 Edge Function 源码目录删除 | YYC³ Team |

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>

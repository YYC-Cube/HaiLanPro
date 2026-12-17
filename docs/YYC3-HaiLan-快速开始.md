---
file: YYC3-HaiLan-快速开始.md
title: HaiLan Pro 快速开始
description: 环境准备、本地开发、测试、构建与常见命令
author: YYC³ Team <admin@0379.email>
version: v1.0.0
created: 2026-12-18
updated: 2026-12-18
status: published
tags: [getting-started, development, hailan]
category: guide
language: zh-CN
audience: developers
complexity: basic
---

# HaiLan Pro 快速开始

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

---

## 环境准备

| 工具 | 版本 | 来源 |
| ---- | ---- | ---- |
| Node.js | 22 | `.mise.toml` |
| pnpm | 10.34.3 | `.mise.toml` |

使用 mise 可自动切换：`mise install`。

## 安装与运行

```bash
pnpm install
pnpm dev                  # 默认 http://localhost:8443
PORT=9000 pnpm dev        # 自定义端口
```

开发服务器使用 `vite.figma.config.ts`；源码修改通过热更新生效。Figma Make 环境内置服务器时，优先复用现有端口，不要启动第二个实例。

## 验证

```bash
pnpm test -- --run        # 当前范围：7 个测试文件 / 156 个断言
pnpm build                # 生产构建，输出 dist/
pnpm preview              # 预览构建产物
```

## 常用路径

- 入口：`src/main.tsx`
- 路由与 Provider：`src/app/App.tsx`
- 自定义路由：`src/app/components/routing/CustomRouter.tsx`
- 设计系统组件：`src/app/components/design-system/`
- 错误边界：`src/app/components/ErrorBoundary.tsx`
- 测试配置：`vitest.config.ts`

## 调试提示

- 页面出现「页面加载失败」时，先查看浏览器控制台组件栈，再检查对应导入是否为有效组件类型。
- 依赖 CJS/ESM 互操作问题（如 `react-slick`）应在导入处做兼容，不要直接修改 `node_modules`。
- 不要将真实密钥写入 `.env`、测试夹具或提交信息。

## 变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| ---- | ---- | -------- | ---- |
| v1.0.0 | 2026-12-18 | 建立统一快速开始流程 | YYC³ Team |

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>

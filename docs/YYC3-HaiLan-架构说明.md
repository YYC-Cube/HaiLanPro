---
file: YYC3-HaiLan-架构说明.md
title: HaiLan Pro 架构说明
description: 启动链路、路由边界、模块依赖与关键数据流
author: YYC³ Team <admin@0379.email>
version: v1.0.0
created: 2026-12-18
updated: 2026-12-18
status: published
tags: [architecture, dataflow, hailan]
category: guide
language: zh-CN
audience: developers,architects
complexity: intermediate
---

# HaiLan Pro 架构说明

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

---

## 启动链路

`index.html` → `src/main.tsx`（`createRoot` + `StrictMode`）→ `src/app/App.tsx`：

1. 顶层 `ErrorBoundary` 捕获全局渲染错误；
2. `CustomRouter` 使用 `MemoryRouter`（含 react-router v7 future flags），地址栏不暴露内部路径；
3. 依次挂载 `UserProvider` → `CartProvider` → `PrivacyProvider` → `PaymentProvider`；
4. `AppContent` 先显示 `BrandSplash`，再挂载 `CamouflageScreen`、全局 AI 助手、离线横幅与 38 条路由；
5. 页面通过 `lazyNamed` 把命名导出转为默认导出，并逐路由包裹 `Suspense` + `RouteErrorBoundary`。

## 模块关系

```mermaid
flowchart TD
  A[main.tsx] --> B[App.tsx]
  B --> C[CustomRouter / MemoryRouter]
  B --> D[User / Cart / Privacy / Payment Context]
  B --> E[RouteErrorBoundary + Pages]
  E --> F[components/ui · design-system · layout]
  E --> G[app/services 本地模拟服务]
  E --> H[src/services 真实后端服务]
  H --> I[lib/supabase → make-server Edge Function]
  H --> J[lib/crypto · zkproof · webauthn]
  G --> K[data/mockData · localStorage]
```

## 关键数据流

- **用户态**：`UserContext` 以 localStorage 保存偏好与登录态；登出目前使用 `window.location.href`，与 MemoryRouter 的无 URL 模型不一致，见改进建议。
- **购物车 / 支付**：`CartContext` 计算金额，`PaymentContext` 调用 `app/services/paymentService.ts`；支付 ID 由前端生成，未接入服务端校验。
- **医疗记录**：`src/services/medicalVault.service.ts` 在浏览器 encrypt 后再写入后端 `medical_records`，失败时回退 localStorage。
- **隐私**：`PrivacyContext` 统一驱动模糊、锁定、伪装屏；`lib/crypto.ts` 使用 PBKDF2（31 万次迭代）+ AES-256-GCM，密钥仅驻留内存。
- **AI / IPFS**：`src/services/ai.service.ts` 在后端失败时降级本地规则；IPFS 相关调用在原型中以路径模拟，未接入真实网关。

## 构建边界

`vite.config.ts` 将 `node_modules` 统一打入单个 `vendor` chunk；`vite.figma.config.ts` 在其上叠加 Figma 资源解析、站点配置、错误回放与 HMR 兜底插件。生产构建仅验证编译与产物生成，不替代运行时行为验证。

## 变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| ---- | ---- | -------- | ---- |
| v1.0.0 | 2026-12-18 | 基于源码调用链建立架构说明 | YYC³ Team |

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>

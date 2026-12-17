---
id: base-master-01
file: YYC3-HTML-设计标规-指导文档.md
title: YYC³ HTML 设计指导文档 · 综合版（v3.4.1）
layer: 10-基础层
dim: 全维
scope: 全系 HTML 应用统一设计规范（15 章 · 六维现代基线 · 含 42 项优势实证库）
version: v3.4.1
status: 生效
updated: 2026-12-09
source_of_truth: true
related: [meta-catalog-01, meta-audit-01, meta-readme-01, asset-webspec-01]
description: 六维哲学 · 令牌 · 组件 · 五维现代基线 · HUB · 降级链 · 自检清单 · 可视化资产优势实证库 · 资产看板与目录可视化
author: YYC³ Team <admin@0379.email>
tags: [standard, design-system, baseline]
language: zh-CN
---

# YYC³ HTML 设计指导文档 · 综合版（v3.4.1）

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

---

> **版本**：v3.3（生产复用 · 教科书级基线）
> **前身**：v2.1《YYC³ HTML 设计指导文档》
> **基础产物**：DGX-SPARK-HUB.html / DGX-SPARK-HUB-OFFLINE.html / YYC3-管理思维-智能一体化转型.html / HTML-技术核心项分析指导.html
> **配套产物**：`YYC3-HTML-HUB.html`（可自定义添加页面/按钮的多页面跳转枢纽，零依赖单文件）
> **定位**：YYC³ 全系 HTML 应用的统一设计规范（Design System），融合「六维工程基线」与「动画 · 数据 · 参与 · 空间 · 嵌入」五维现代前端基线
> **作者**：YYC³ Team <admin@0379.email>

---

> 完整版本沿革见文末「变更历史」。

### v3.0 融合原则

1. **不推倒重来**：v2.1 的令牌、组件、数据链路、量化函数库、HUB 协议、图标注册表全部保留并继续生效。
2. **新基线并入对应维度**：五维框架不是独立附录，而是分别升级到「空间 / 参与 / 数据 / 动画 / 嵌入」五章，与既有工程规范逐条对齐。
3. **每条能力必须带降级路径**：无网络、无 API、无权限、无高级浏览器特性时，页面仍可读、可用、可追溯。
4. **零依赖单文件仍是第一约束**：React / Zustand / 构建期能力不进入规范；五维新特性中不被广泛支持的部分，必须有原生回退。

---

## 目录

- [一、设计哲学与六维统一](#一设计哲学与六维统一)
- [二、设计令牌（CSS 变量体系）](#二设计令牌css-变量体系)
- [三、空间 · 布局架构](#三空间--布局架构)
- [四、核心组件规范](#四核心组件规范)
- [五、参与 · 交互与无障碍](#五参与--交互与无障碍)
- [六、数据 · 接入链路与量化设计](#六数据--接入链路与量化设计)
- [七、动画 · 动效规范](#七动画--动效规范)
- [八、嵌入 · 隔离与安全分级](#八嵌入--隔离与安全分级)
- [九、技术演进路线图](#九技术演进路线图)
- [十、多页面衔接枢纽（HUB）规范](#十多页面衔接枢纽hub规范)
- [十一、统一图标与品牌主题扩展](#十一统一图标与品牌主题扩展)
- [十二、跨维度降级链](#十二跨维度降级链)
- [十三、综合自检清单](#十三综合自检清单)
- [十四、文件命名与组织](#十四文件命名与组织)
- [十五、可视化资产优势实证库](#十五可视化资产优势实证库)
- [附录 A：色彩速查表](#附录-a色彩速查表)
- [附录 B：功能图标速查](#附录-b功能图标速查)

---

## 一、设计哲学与六维统一

### 1.1 核心理念

```
                    ┌──────────────────────────────────────────┐
                    │      YYC³ 设计哲学 · 六维统一（v2.0 基线） │
                    └───────────────────┬──────────────────────┘
                                        │
          ┌─────────────┬───────────────┼───────────────┬────────────┬────────────┐
          ▼             ▼               ▼               ▼            ▼            ▼
    ┌──────────┐ ┌──────────┐   ┌──────────┐   ┌──────────┐ ┌──────────┐ ┌──────────┐
    │  暗色优先  │ │ 数据驱动  │   │ 交互闭环  │   │ 单文件架构 │ │ 移动适配  │ │ 枢纽互联  │
    │Dark First│ │Data Driven│   │Interactive│   │Single File│ │Responsive│ │Hub Linked│
    └──────────┘ └──────────┘   └──────────┘   └──────────┘ └──────────┘ └──────────┘
```

| 原则 | 说明 | 实现体现 |
| ------ | ------ | ---------- |
| **暗色优先** | 深色背景为默认主题，提供沉浸式视觉体验；浅色为可切换备选 | `--bg: #0a0a0f` 为默认，`.light` 类切换 |
| **数据驱动** | 所有内容由 JS 数据结构渲染，HTML 仅作为骨架容器 | `GUIDES[]` / `DIMENSIONS[]` / `PAGES[]` 数据数组驱动渲染 |
| **交互闭环** | 每个元素都有明确的交互反馈：hover、click、progress、state | 卡片悬浮、步骤折叠、进度追踪、主题切换 |
| **单文件架构** | CSS + HTML + JS 全部内联在一个 `.html` 文件中，零依赖零构建 | 无外部 CDN、无 npm、无构建步骤 |
| **移动适配** | 768px 断点自动切换布局，侧边栏折叠、网格自适应 | `@media (max-width: 768px)` + 容器查询（见 §3.4） |
| **枢纽互联** | 每个页面都可被枢纽登记、可从枢纽直达、可回跳枢纽，形成可导航的页面网络 | `YYC3-HTML-HUB.html` + `PAGES[]` 注册表 + `#/page/{id}` 深链 |

### 1.2 六维现代基线（五维 + 离线闭环 · v3.0 并入 · v3.4 补离线）

六维工程基线解决「页面怎么搭起来」，六维现代基线解决「交互与内容怎么立得住、断网怎么不掉线」。两者叠加，构成一条性能可控、可访问可降级、隔离有边界、离线可续的 HTML 设计基线：

| 维度 | 一句话准则 | 主章节 |
| ------ | ---------- | ------ |
| **动画 Animation** | 动画服务于状态变化的理解，不是装饰；能交给合成器的不交给主线程 | §7 |
| **数据 Data** | 先定解释型还是探索型，再选渲染器；图表必须有口径、有对比、有趋势 | §6 |
| **参与 Participation** | 先原生 HTML 后自定义组件；拖拽必须有非拖拽替代，焦点必须可见可达 | §5 |
| **空间 Spatial** | 组件内部用容器查询而非全局断点；尺寸由内在内容决定，少写魔法数字 | §3 |
| **嵌入 Embedding** | 隔离强度决定方案：不可信内容进 sandbox，可信组件进 Shadow DOM，密集计算进 Worker | §8 |
| **离线 Offline** | 网络是增强而非前提：断网不宕机、恢复秒同步；离线优先写本地，冲突按服务端时间戳优先合并 | §8.8 |

### 1.3 视觉语言

```
色彩体系
┌─────────────────────────────────────────────────────────────┐
│  主色    --accent-v  #8b5cf6  紫色 (Violet)     品牌/强调/激活  │
│  副色    --accent-c  #06b6d4  青色 (Cyan)       链接/信息/提示  │
│  成功    --accent-e  #22c55e  绿色 (Emerald)    完成/正常/通过  │
│  警告    --accent-o  #f59e0b  橙色 (Orange)     警告/中等难度   │
│  危险    --accent-r  #ef4444  红色 (Red)        错误/高难度/删除 │
│  粉色    --accent-p  #ec4899  粉色 (Pink)       创意/多媒体     │
└─────────────────────────────────────────────────────────────┘

层级体系（暗色模式）
┌─────────────────────────────────────────────────────────────┐
│  --bg        #0a0a0f    页面背景（最深）                       │
│  --bg2       #12121a    侧边栏/顶栏背景                         │
│  --bg3       #1a1a2e    卡片/Hero 渐变背景                      │
│  --surface   rgba(255,255,255,0.03)  卡片表面（微透明白）        │
│  --border    rgba(255,255,255,0.08)  边框（微透明白）           │
│  --text      #f1f1f6    主文字（高对比白）                      │
│  --text2     rgba(255,255,255,0.65)  次要文字                   │
│  --text3     rgba(255,255,255,0.35)  辅助/占位文字               │
└─────────────────────────────────────────────────────────────┘
```

---

## 二、设计令牌（CSS 变量体系）

### 2.1 完整变量清单

```css
:root {
  /* ═══ 背景 ═══ */
  --bg: #0a0a0f;              /* 页面背景 */
  --bg2: #12121a;             /* 次级背景（侧边栏/顶栏） */
  --bg3: #1a1a2e;             /* 三级背景（渐变/Hero） */

  /* ═══ 表面与边框 ═══ */
  --surface: rgba(255, 255, 255, 0.03);       /* 卡片表面 */
  --surface-hover: rgba(255, 255, 255, 0.06);  /* 卡片悬浮 */
  --border: rgba(255, 255, 255, 0.08);         /* 默认边框 */
  --border-hover: rgba(255, 255, 255, 0.15);   /* 悬浮边框 */

  /* ═══ 文字 ═══ */
  --text: #f1f1f6;                         /* 主文字 */
  --text2: rgba(255, 255, 255, 0.65);      /* 次要文字 */
  --text3: rgba(255, 255, 255, 0.35);      /* 辅助文字 */

  /* ═══ 强调色 ═══ */
  --accent-v: #8b5cf6;   /* 紫色 — 品牌主色 */
  --accent-c: #06b6d4;   /* 青色 — 信息/链接 */
  --accent-e: #22c55e;   /* 绿色 — 成功/完成 */
  --accent-r: #ef4444;   /* 红色 — 错误/危险 */
  --accent-o: #f59e0b;   /* 橙色 — 警告/中等 */
  --accent-p: #ec4899;   /* 粉色 — 创意/多媒体 */

  /* ═══ 圆角 ═══ */
  --radius: 14px;        /* 大圆角（卡片/Hero） */
  --radius-sm: 8px;     /* 小圆角（按钮/输入框/标签） */

  /* ═══ 阴影 ═══ */
  --shadow: 0 4px 24px rgba(0, 0, 0, 0.3);  /* 暗色阴影 */
  /* 浅色模式: 0 4px 24px rgba(0, 0, 0, 0.08) */

  /* ═══ 字体 ═══ */
  --font: -apple-system, BlinkMacSystemFont, 'Segoe UI',
          'PingFang SC', 'Microsoft YaHei', sans-serif;
  --font-mono: 'SF Mono', 'Fira Code', 'Cascadia Code',
               'JetBrains Mono', 'Consolas', monospace;
}
```

### 2.2 浅色主题覆写

```css
.light {
  --bg: #f5f5f0;
  --bg2: #e8e8e3;
  --bg3: #ddd;
  --surface: rgba(0, 0, 0, 0.02);
  --surface-hover: rgba(0, 0, 0, 0.05);
  --border: rgba(0, 0, 0, 0.08);
  --border-hover: rgba(0, 0, 0, 0.15);
  --text: #1a1a2e;
  --text2: rgba(0, 0, 0, 0.55);
  --text3: rgba(0, 0, 0, 0.3);
  --shadow: 0 4px 24px rgba(0, 0, 0, 0.08);
}
```

### 2.3 主题切换 JS

```javascript
function toggleTheme() {
  var isLight = document.documentElement.classList.toggle('light');
  localStorage.setItem('theme', isLight ? 'light' : 'dark');
}
function initTheme() {
  if (localStorage.getItem('theme') === 'light') toggleTheme();
}
initTheme(); // 页面加载时立即执行，避免闪烁
```

> **关键**：`initTheme()` 在 `<style>` 之后、`<body>` 之前内联执行，防止主题闪烁（FOUC）。影响首屏布局的内联脚本应加 `blocking="render"`（见 §7.3）。

### 2.4 扩展令牌（间距 / 圆角 / 字号 / 阴影 / 图标尺寸）

> 来源：《YYC³ 自定义主题设计》的「字体 / 布局 / 颜色 / 品牌」四套体系，按单文件零依赖原则裁剪，只保留可直接落地的部分。

```css
:root {
  /* ═══ 间距阶（4 的倍数） ═══ */
  --space-1: 4px;   --space-2: 8px;   --space-3: 12px;  --space-4: 16px;
  --space-5: 20px;  --space-6: 24px;  --space-8: 32px;  --space-10: 40px;
  --space-12: 48px;

  /* ═══ 圆角阶 ═══ */
  --radius-xs: 4px;      /* 徽标 / 小标签 */
  --radius-sm: 8px;      /* 按钮 / 输入框 */
  --radius-md: 12px;     /* 卡片（新页面优先） */
  --radius-lg: 16px;     /* 弹窗 / 大容器 */
  --radius-xl: 24px;     /* 特大容器 */
  --radius-full: 9999px; /* 头像 / 圆点 / 胶囊 */
  /* --radius: 14px 为 v1 卡片旧别名，新代码请用 --radius-md */

  /* ═══ 字号阶 ═══ */
  --fs-xs: 12px;   --fs-sm: 14px;  --fs-base: 16px; --fs-lg: 18px;
  --fs-xl: 20px;   --fs-2xl: 24px; --fs-3xl: 30px;
  --fw-regular: 400; --fw-medium: 500; --fw-semibold: 600; --fw-bold: 700;

  /* ═══ 阴影阶（暗色默认） ═══ */
  --shadow-xs: 0 1px 2px rgba(0, 0, 0, 0.20);
  --shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.25);
  --shadow-md: 0 4px 6px rgba(0, 0, 0, 0.28);
  --shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.32);
  --shadow-xl: 0 20px 25px rgba(0, 0, 0, 0.36);

  /* ═══ 图标尺寸阶（见 §11） ═══ */
  --icon-xs: 14px;  --icon-sm: 16px;  --icon-md: 18px;
  --icon-lg: 24px;  --icon-xl: 32px;
  --icon-btn: 34px;       /* 图标按钮视觉尺寸 */
  --icon-tap: 44px;       /* 移动端最小点击热区 */
}
.light {
  --shadow-xs: 0 1px 2px rgba(0, 0, 0, 0.05);
  --shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.08);
  --shadow-md: 0 4px 6px rgba(0, 0, 0, 0.08);
  --shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.10);
  --shadow-xl: 0 20px 25px rgba(0, 0, 0, 0.12);
}
```

| 借鉴项 | 原方案 | 本规范落地 |
| ------ | ------ | ---------- |
| OKLch 语义色 | 设计期用 OKLch 精确调色 | 设计期可用 `oklch()`，交付写 HEX；语义仍走 `--accent-*` |
| 字体三级 + 字号阶 | Inter / Segoe / system | 保留系统字体栈，新增 `--fs-*` / `--fw-*` 阶 |
| 间距 / 圆角 / 阴影阶 | 5–12 级 | 4px 基准，圆角 6 级，阴影 5 级 |
| 品牌元素 | Logo / 标语 / 标题 / 版权 | 统一 `BRANDING` 对象（见 §11.8） |
| 主题 JSON + 版本 | 导入导出 + IndexedDB 版本 | `yyc3:theme:custom:v1`，最多 50 个快照 |
| 对比度检测 | WCAG AA/AAA | 内置 `contrast()` 函数（见 §11.9） |

> **不采用**：React / Zustand / 字体上传等构建期能力——单文件 HTML 以「零依赖、可邮件传输」为第一约束。

---

## 三、空间 · 布局架构

### 3.1 三段式布局

```
┌──────────┬──────────────────────────────────────────┐
│          │  ┌─ Topbar (sticky, blur) ──────────────┐ │
│  Sidebar │  │ ☰  标题 · 副标题     🔍 ⏰ 📤 ⬆⬇ ↻ 🌙 │ │
│  (fixed) │  └──────────────────────────────────────┘ │
│  280px   │                                            │
│          │  ┌─ Content (max-width) ────────────────┐ │
│  ┌──────┐│  │                                       │ │
│  │Logo  ││  │  Hero / Dashboard                     │ │
│  ├──────┤│  │  ┌─────────┐ ┌─────────┐ ┌─────────┐ │ │
│  │Search││  │  │  Card   │ │  Card   │ │  Card   │ │ │
│  ├──────┤│  │  └─────────┘ └─────────┘ └─────────┘ │ │
│  │Progr.││  │  ┌─────────┐ ┌─────────┐             │ │
│  ├──────┤│  │  │  Card   │ │  Card   │             │ │
│  │  Nav ││  │  └─────────┘ └─────────┘             │ │
│  │      ││  │                                       │ │
│  │ Group││  │  Guide Detail (条件显示)               │ │
│  │ Group││  │                                       │ │
│  └──────┘│  └───────────────────────────────────────┘ │
└──────────┴──────────────────────────────────────────┘
```

### 3.2 关键布局规则

| 组件 | 规则 | CSS 实现 |
| ------ | ------ | ---------- |
| `.app` | flex 容器，`min-height: 100dvh` | `display: flex` |
| `.sidebar` | 固定定位，280px 宽，可折叠 | `position: fixed; width: 280px; transition: transform 0.3s` |
| `.main` | 左边距 = 侧边栏宽度，可展开 | `margin-left: 280px; transition: margin-left 0.3s` |
| `.topbar` | sticky 定位，毛玻璃背景 | `position: sticky; backdrop-filter: blur(16px)` |
| `.content` / `.dashboard` | 最大宽度居中 | `max-width: 1400px; margin: 0 auto` |
| `.card-grid` | CSS Grid 自适应 | `grid-template-columns: repeat(auto-fill, minmax(320px, 1fr))` |

### 3.3 移动端断点（页面结构层）

```css
@media (max-width: 768px) {
  .sidebar { transform: translateX(-100%); }     /* 默认隐藏 */
  .sidebar.show { transform: translateX(0); }    /* 汉堡按钮展开 */
  .main { margin-left: 0; }                      /* 全宽 */
  .topbar-search { display: block; }             /* 显示顶栏搜索 */
  .card-grid { grid-template-columns: 1fr; }     /* 单列 */
}
```

### 3.4 容器查询（组件内部层，v3.0 新增）

> **原则**：2026 年的响应式不是「断点驱动」。页面结构用媒体查询、组件内部用容器查询、排版用 `clamp()`、布局用内在网格四者协同。判断一个组件「在什么尺寸下变成什么样」，应该问的是「它实际占了多少空间」，而不是「视口多宽」。容器查询基于祖先元素尺寸而非视口，因此组件放入侧边栏或主区域时能各自适配，不需要为每个上下文重写断点。

```css
.card-wrapper {
  container: card-container / inline-size;
}

@container card-container (min-width: 500px) {
  .card { display: grid; grid-template-columns: 1fr 2fr; }
}
```

**内在尺寸优先**：布局优先使用 `min-content`、`max-content`、`fit-content()` 和 `fr`、`minmax()`，少写固定宽高；使用 `repeat(auto-fit/auto-fill, ...)` 时，容器必须有确定的 `inline-size`，否则轨道数不可预测。

```css
/* 推荐：内容决定最小宽度，轨道自动伸缩 */
.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(280px, 100%), 1fr));
  gap: var(--space-4);
}
```

### 3.5 视口单位与流式排版

- 全高区块使用 `dvh / svh / lvh` 替代 `100vh`，避免移动端地址栏导致的裁切问题：

  ```css
  .app { min-height: 100dvh; }
  @supports not (height: 100dvh) { .app { min-height: 100vh; } }
  ```

- 字号用 `clamp()` 做流式排版，避免在窄屏溢出、宽屏过小：

  ```css
  .page-title { font-size: clamp(var(--fs-xl), 1.4rem + 1.2vw, var(--fs-3xl)); }
  ```

### 3.6 空间自检三问

1. 这个组件是否在不同于视口的容器中被复用？如果是，它的内部布局是否由容器查询驱动？
2. 它的尺寸是否由内容（`min-content` / `fit-content`）而非魔法数字决定？
3. 全高区块是否使用了 `dvh` 系列单位，流式字号是否走 `clamp()`？

> 三个问题中任一为「否」，布局的可复用性就有缺口。容器查询不受支持时，回退到合理默认布局（单列 / 全宽），见 §12。

---

## 四、核心组件规范

### 4.1 卡片（Card）

```
┌─────────────────────────────────────────┐
│ ▔▔▔▔▔▔▔▔▔ ← gc-bar（顶部彩色条 3px）      │
│                                         │
│  ┌────┐  标题文本                  ◯    │  ← gc-head（图标+标题+勾选）
│  │icon│  ⭐⭐ 中等 · ⏱ 20 min            │  ← gc-meta（难度标签+时长）
│  └────┘                                 │
│                                         │
│  描述文本，最多两行截断...                  │  ← gc-desc（-webkit-line-clamp: 2）
│                                         │
│  [tag1] [tag2] [tag3]                   │  ← gc-tags（前置条件标签）
│                                         │
│  ⚡ 操作步骤                             │  ← gc-steps（步骤预览）
│  ① 步骤一  ② 步骤二  ③ 步骤三  查看全部→   │
│                                         │
└─────────────────────────────────────────┘
```

**CSS 关键属性**：

```css
.guide-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: var(--space-5);
  transition: transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;
  animation: fadeUp 0.4s ease both;    /* 入场动画，门控见 §7.5 */
}
.guide-card:hover {
  transform: translateY(-2px);          /* 上浮 2px（仅 transform，不触发布局） */
  border-color: var(--border-hover);
  box-shadow: var(--shadow);
}
```

### 4.2 步骤详情（Guide Detail）

```
← 返回操作中心

┌─────────────────────────────────────────┐
│  ┌────┐                                  │
│  │icon│  指南标题                         │  ← gd-hero
│  └────┘  描述文本                         │
│          📂 分类 · ⭐ 难度 · ⏱ 时长        │
└─────────────────────────────────────────┘

📊 进度  ████████░░░░░░░░  8/12 步 (67%)    ← gd-progress

📋 前置条件                                ← gd-prereq
  • 条件一
  • 条件二

┌─────────────────────────────────────────┐
│ ① 步骤标题                    ⏱ 5 min  ▶ │  ← step-head（可折叠）
│                                         │
│  步骤内容文本...                          │  ← step-body
│                                         │
│  ┌─ code-block ───────────────────────┐ │  ← 代码块（可复制）
│  │ bash                        📋 复制 │ │
│  │ docker run --gpus all ...          │ │
│  └─────────────────────────────────────┘ │
│                                         │
│  ⚠️ 警告内容                            │  ← step-warning
│  💡 提示内容                             │  ← step-tip
└─────────────────────────────────────────┘
```

### 4.3 难度标签色彩

| 难度 | 色彩 | 背景 | CSS |
| ------ | ------ | ------ | ----- |
| ⭐ 简单 (easy) | `#22c55e` | `rgba(34,197,94,0.12)` | `.gc-tag.easy` |
| ⭐⭐ 中等 (medium) | `#f59e0b` | `rgba(245,158,11,0.12)` | `.gc-tag.medium` |
| ⭐⭐⭐ 高 (hard) | `#ef4444` | `rgba(239,68,68,0.12)` | `.gc-tag.hard` |

> 颜色之外必须配文字（简单 / 中等 / 高），不能仅靠颜色区分等级（见 §5.7）。

### 4.4 代码块

```css
.code-block {
  border-radius: var(--radius-sm);
  overflow: hidden;
  border: 1px solid var(--border);
}
.code-hdr {
  display: flex;
  justify-content: space-between;
  padding: 6px 12px;
  background: var(--bg2);
}
.code-block pre {
  padding: var(--space-4) var(--space-3);
  overflow-x: auto;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  line-height: 1.6;
  background: var(--bg);
}
```

**复制功能**：点击 `复制` 按钮 → `navigator.clipboard.writeText()` → 按钮变为 `已复制` → 2 秒后恢复；Clipboard API 不可用时降级为 `prompt()` 手动复制（见 §12）。

### 4.5 功能组件 · 统一图标模块（速览）

> 完整规范见 §11。核心一句话：**功能控件用线性 SVG，内容表达用 emoji；同一语义只允许一个图标。**

| 维度 | 规范 |
| ------ | ------ |
| 画布 | `24 × 24` 视图框，`stroke-width: 1.75`，圆头圆角连接，`fill: none` |
| 颜色 | 一律 `stroke="currentColor"`，随父级 `color` 变化，禁止在 SVG 内写死色值 |
| 尺寸 | 行内 14 / 紧凑按钮 16 / 默认 18 / 导航 24 / 空态 32 |
| 按钮容器 | 视觉 34×34，`--radius-sm`；移动端点击热区补足 44×44 |
| 状态 | 默认 `--text2` → hover `--text` + `--surface-hover` → 激活 `--accent-v` → 禁用 40% 透明 |
| 语义 | 一个功能只对应一个图标 key，跨页面不得改写（如「导出」永远是 `download`） |
| 无障碍 | 图标按钮必须 `aria-label`；纯装饰图标 `aria-hidden="true"` |
| 禁用 | ✕ 用 emoji 承载删除/危险操作（跨平台字形不一致、不可着色） |

```html
<!-- 图标按钮：可见图标 + 隐藏文案 -->
<button class="icon-btn" aria-label="导出清单" title="导出清单">
  <svg class="ic" width="18" height="18" viewBox="0 0 24 24" fill="none"
       stroke="currentColor" stroke-width="1.75" stroke-linecap="round"
       stroke-linejoin="round" aria-hidden="true">
    <path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>
  </svg>
</button>
```

```css
.ic { display: inline-block; vertical-align: -0.15em; flex: none; }
.icon-btn {
  width: var(--icon-btn); height: var(--icon-btn);
  display: grid; place-items: center;
  color: var(--text2); background: var(--surface);
  border: 1px solid var(--border); border-radius: var(--radius-sm);
  cursor: pointer; transition: color 0.2s, background 0.2s, border-color 0.2s;
}
.icon-btn:hover { color: var(--text); background: var(--surface-hover); border-color: var(--border-hover); }
.icon-btn:focus-visible { outline: 2px solid var(--accent-v); outline-offset: 2px; }
.icon-btn:disabled { opacity: 0.4; cursor: not-allowed; }
.icon-btn.danger:hover { color: var(--accent-r); border-color: rgba(239, 68, 68, 0.4); }
@media (max-width: 768px) { .icon-btn { width: var(--icon-tap); height: var(--icon-tap); } }
```

---

## 五、参与 · 交互与无障碍

### 5.1 核心原则：先原生 HTML，后自定义组件

正确的内置元素（`button`、`input`、`details`、`dialog`）自带键盘行为、焦点管理和屏幕阅读器语义，是最可靠的可访问性模式。任何依赖 `div + @click` 的「伪控件」，都必须额外补齐键盘路径（`Enter` / `Space` 触发）、可见焦点和 ARIA 语义；补不齐的，换成原生元素。

| 场景 | 优先使用 | 不要使用 |
| ------ | ---------- | ---------- |
| 可点击操作 | `<button type="button">` | `<div onclick>` 伪按钮 |
| 展开 / 折叠 | `<details><summary>` | 自写折叠 + `role="button"` 兜底 |
| 弹窗 | `<dialog>` + `showModal()` | 自写遮罩 + 焦点圈定 |
| 输入 | 对应类型 `<input>`（date / number / email …） | 纯文本框 + 自行校验 |
| 导航 | `<a href>` | `<span onclick>` 伪链接 |

### 5.2 已实现功能矩阵

| 功能 | 触发方式 | 技术实现 | 状态持久化 |
| ------ | ---------- | ---------- | ------------ |
| **主题切换** | 🌙/☀️ 按钮 | `classList.toggle('light')` | `localStorage.theme` |
| **侧边栏折叠** | ☰ 按钮 | `classList.toggle('hidden')` | — |
| **智能搜索** | 搜索框输入 | `smartMatch()` 全/半角模糊匹配 | — |
| **分类筛选** | 筛选按钮 | `filterByCategory()` | — |
| **步骤折叠** | 点击步骤标题 | `classList.toggle('open')` | `localStorage.step-open-{id}-{n}` |
| **步骤完成** | 点击步骤编号 | `toggleStepDone()` | `localStorage.step-done-{id}-{n}` |
| **指南完成** | 卡片勾选圆 | `toggleDone()` | `localStorage.guide-done-{id}` |
| **进度追踪** | 自动计算 | `updateSidebarProgress()` | — |
| **进度导出** | ⬇ 按钮 | `Blob → JSON → download` | 文件下载 |
| **进度导入** | ⬆ 按钮 | `FileReader → JSON → localStorage` | — |
| **进度重置** | ↻ 按钮 | `confirm() → removeAll` | — |
| **步骤预览** | "查看全部 N 步" | Modal / `<dialog>` 弹窗 | — |
| **代码复制** | 复制按钮 | `clipboard.writeText()` | — |
| **Hash 路由** | URL hash 变化 | `#guide-{id}` / `#guide-{id}-step-{n}` | URL |
| **分享页面** | 📤 按钮 | `navigator.share()` / `clipboard` | — |
| **实时时钟** | 自动 | `setInterval(updateClock, 1000)` | — |

### 5.3 搜索算法

```javascript
function smartMatch(text, query) {
  if (!query) return true;
  // 1. 全角→半角归一化
  var norm = s => s.replace(/[\uff01-\uff5e]/g, c =>
    String.fromCharCode(c.charCodeAt(0) - 0xfee0)).replace(/\u3000/g, ' ');
  var tn = norm(text.toLowerCase());
  var qn = norm(query.toLowerCase());
  // 2. 逐字符顺序匹配（支持中文字符级、英文词级）
  var pos = 0;
  for (var ch of qn) {
    var idx = tn.indexOf(ch, pos);
    if (idx === -1) {
      if (tn.indexOf(ch) === -1) return false;
      continue;
    }
    pos = idx + 1;
  }
  return true;
}
```

### 5.4 拖拽的合规基线（WCAG 2.2 SC 2.5.7 · AA）

凡是依赖拖拽完成的功能，必须提供不使用拖拽的单指操作替代；除非拖拽路径本身携带不可替代的语义（如绘图、地图区域选择）。看板列间移动、列表排序这类常见模式，合规做法是提供显式的「移到某列 / 上移 / 下移」按钮，或「单击选中 → 单击目标位置」的两步操作。

```html
<div class="kanban-card" id="task-b" draggable="true">
  Task B
  <button aria-label="Move Task B to To Do">Move to To Do</button>
  <button aria-label="Move Task B to In Progress">Move to In Progress</button>
</div>
```

| 交互模式 | 拖拽可作为主路径 | 必须提供的替代 |
| ------ | ------ | ------ |
| 看板列间移动 | 可选 | 目标列移动按钮 |
| 列表排序 | 可选 | 上移 / 下移按钮 |
| 附件上传 | 可选 | 文件选择 `<input type="file">` |
| 绘图 / 画布选区 | 是（语义不可替代） | 不需要通用替代，但需撤销与坐标读取 |

### 5.5 触控与焦点红线

1. **触控目标**：最小 24×24 CSS px（WCAG 2.2 AA），移动端推荐 44×44 px；可通过伪元素扩大热区，不放大图形本身。
2. **悬停依赖**：关键操作不能只藏在 `:hover` 后面，触屏与键盘用户必须能触达。
3. **焦点可见**：`:focus-visible { outline: 2px solid var(--accent-v); outline-offset: 2px; }`，禁止 `outline: none` 后不补替代样式。
4. **焦点陷阱**：弹窗 / 抽屉打开时焦点圈定在内部，关闭后焦点回到触发元素；不得让键盘在组件内死循环出不来。
5. **精细手势**：不使用需要精细连续控制且无替代的手势（如长按拖拽排序、双指缩放作为唯一操作）。
6. **键盘可达**：所有自定义控件支持 `Tab` 聚焦、`Enter` / `Space` 激活、`Esc` 关闭浮层。

### 5.6 伪控件补齐清单

```javascript
/* 伪控件最少需要补齐的路径 */
function makeFakeButton(el, onActivate) {
  el.setAttribute('role', 'button');
  el.setAttribute('tabindex', '0');
  el.addEventListener('click', onActivate);
  el.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onActivate(); }
  });
}
```

> 优先级：能换原生 `button` 就不用 `makeFakeButton()`；此清单只是兜底，不是推荐做法。

### 5.7 状态表达不依赖单一颜色

成功 / 失败 / 风险 / 等级的表达，必须在颜色之外叠加文字、图标、`title` 或 `aria-label` 冗余编码；色盲用户与单色打印场景下信息仍可识别。

---

## 六、数据 · 接入链路与量化设计

> **定位**：单文件 HTML 不止是「展示层」，它可以是浏览器内的轻量数据终端。
> **边界**：浏览器负责「呈现、聚合、交互」，不承担「直连生产库、全量计算、长期存储」。

### 6.1 先定意图：解释型还是探索型

画图表之前，先决定图表是 **解释型（explanatory）** 还是 **探索型（exploratory）**：

| 类型 | 服务目标 | 典型要素 | 禁忌错配 |
| ------ | ------ | ---------- | ---------- |
| **解释型** | 讲清一个论点 | 标注、强调一条序列、弱化其余、固定视图 | 不要加多余过滤 / 刷选 / 缩放，分散结论 |
| **探索型** | 让用户自己筛选和追问 | 过滤、刷选、tooltip、缩放、下钻 | 不要用一句话结论框死视图，也不要堆满标注 |

> 用解释型的克制去做探索工具，或用探索型的复杂度去做一句话结论，都是维度错配。

### 6.2 五段式数据链路

```
  采集            清洗            存储            计算            呈现
┌────────┐    ┌────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐
│ fetch  │ →  │ 归一化  │ →  │ IndexedDB│ →  │ Worker   │ →  │ Canvas   │
│ WS/SSE │    │ 去重/补全│    │ 分页缓存  │    │ 聚合/派生 │    │ SVG/DOM  │
│ 文件导入│    │ 类型转换 │    │ 增量快照  │    │ 指标计算  │    │ 大屏/看板 │
└────────┘    └────────┘    └──────────┘    └──────────┘    └──────────┘
     ▲                                                             │
     └───────────────── 反馈闭环：口径校准 · 异常回查 ────────────────┘
```

| 环节 | 浏览器能力 | 关键约束 | 典型实现 |
| ------ | ---------- | ---------- | ---------- |
| 采集 | `fetch` / `WebSocket` / `EventSource` / `File` / `Clipboard` | 跨域、鉴权、限流 | 后端代理 + Token 短期化 |
| 清洗 | 纯 JS 函数 | 不可阻塞主线程 | 归一化 + 去重 + 值域钳制 |
| 存储 | `localStorage`（≤5MB）/ `IndexedDB`（GB 级）/ 内存 | 容量、序列化成本 | 快照 + 差值合并 |
| 计算 | `Web Worker` + `TypedArray` | 单次任务 ≤ 50ms 切片 | 聚合、分位、异常检测 |
| 呈现 | Canvas 2D / SVG / DOM / CSS | 节点数、重排、像素比 | 虚拟滚动 + 降采样 |

### 6.3 数据接入四通道

```javascript
/* ① 静态内嵌：数据与逻辑分离（最稳，离线可用） */
var raw = JSON.parse(document.getElementById('yyc3-data').textContent);

/* ② fetch：带超时、重试、取消、分页 */
async function fetchJSON(url, opt) {
  opt = opt || {};
  var ctrl = new AbortController();
  var timer = setTimeout(function () { ctrl.abort(); }, opt.timeout || 8000);
  try {
    var res = await fetch(url, {
      signal: ctrl.signal,
      headers: Object.assign({ 'Accept': 'application/json' }, opt.headers || {})
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

/* ③ WebSocket：心跳 + 指数退避重连（大屏实时必备） */
function connectStream(url, onMessage) {
  var retry = 0, ws;
  (function open() {
    ws = new WebSocket(url);
    ws.onopen = function () { retry = 0; };
    ws.onmessage = function (e) { onMessage(JSON.parse(e.data)); };
    ws.onclose = function () {
      var wait = Math.min(30000, 1000 * Math.pow(2, retry++));
      setTimeout(open, wait);
    };
  })();
}

/* ④ 文件导入：CSV / JSON，拖拽即用（零依赖解析） */
function parseCSV(text) {
  var rows = [], row = [], cur = '', q = false;
  for (var i = 0; i < text.length; i++) {
    var c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cur += '"'; i++; }
      else if (c === '"') q = false;
      else cur += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(cur); cur = ''; }
    else if (c === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
    else if (c !== '\r') cur += c;
  }
  if (cur !== '' || row.length) { row.push(cur); rows.push(row); }
  return rows;
}
```

> **三个不要**：不要浏览器直连生产库；不要无鉴权跨域裸 `fetch`；不要一次性拉全量数据（分页 + 懒加载 + 缓存）。

### 6.4 渲染器选择（v3.0 明确选型依据）

选择依据不是「哪个更流行」，而是：**数据点规模、是否需要键盘与屏幕阅读器访问、是否需要深度自定义**。

| 渲染器 | 优势 | 边界与约束 | 适用规模 |
| ------ | ------ | ---------- | -------- |
| **SVG** | 可访问性友好，可被读屏、可样式化、矢量缩放不失真 | 节点数过多时 DOM 膨胀 | 中小数据量（节点 < 2000） |
| **Canvas / WebGL** | 大数据量绘制成本恒定，流畅 | 无障碍需要手动补齐（语义、焦点、坐标拾取），不能依赖默认语义 | 万点以上趋势 / 热力 / 图谱 |

SVG 响应式与语义化写法：

```html
<svg role="img" aria-roledescription="chart" aria-label="近 6 个月营收趋势"
     viewBox="0 0 600 200" width="100%" height="100%">
  <!-- 坐标轴 / 序列 / 标注 -->
</svg>
```

**多序列移动端图表优先使用 small multiples（小倍数图）而非叠加**，避免序列互相遮挡、图例对不上。

### 6.5 大数据量渲染三件套

| 技术 | 解决什么 | 关键实现 | 适用阈值 |
| ------ | ---------- | ---------- | ---------- |
| **虚拟滚动** | 万级列表 DOM 爆炸 | 只渲染可视区 + 上下留白占位 | 行数 > 500 |
| **分片渲染** | 长任务阻塞主线程 | `requestAnimationFrame` 每帧 ≤ 200 节点 | 单次插入 > 1000 节点 |
| **Web Worker** | 聚合计算卡顿 | 主线程只传「结果」，不传 DOM | 单次计算 > 50ms |

```javascript
/* 虚拟滚动核心：可见窗口 + 占位高度 */
function renderVirtual(container, rows, rowH, renderRow) {
  var viewH = container.clientHeight;
  var start = Math.floor(container.scrollTop / rowH);
  var count = Math.ceil(viewH / rowH) + 2;
  var slice = rows.slice(start, start + count);
  container.style.height = rows.length * rowH + 'px';
  container.innerHTML = '';
  var frag = document.createDocumentFragment();
  slice.forEach(function (r, i) {
    var el = renderRow(r);
    el.style.position = 'absolute';
    el.style.top = (start + i) * rowH + 'px';
    el.style.height = rowH + 'px';
    frag.appendChild(el);
  });
  container.appendChild(frag);
}

/* Worker：聚合计算移出主线程 */
var workerCode = `
self.onmessage = function (e) {
  var rows = e.data.rows, key = e.data.key;
  var map = Object.create(null);
  for (var i = 0; i < rows.length; i++) {
    var k = rows[i][key];
    map[k] = (map[k] || 0) + 1;
  }
  self.postMessage(map);
};`;
var worker = new Worker(URL.createObjectURL(new Blob([workerCode], { type: 'text/javascript' })));
worker.onmessage = function (e) { renderBars(e.data); };
worker.postMessage({ rows: rows, key: 'cat' });
```

**IndexedDB 最小封装（大容量快照）**

```javascript
function openDB(name, store) {
  return new Promise(function (resolve, reject) {
    var req = indexedDB.open(name, 1);
    req.onupgradeneeded = function () {
      req.result.createObjectStore(store, { keyPath: 'id' });
    };
    req.onsuccess = function () { resolve(req.result); };
    req.onerror = function () { reject(req.error); };
  });
}
async function putAll(db, store, list) {
  var tx = db.transaction(store, 'readwrite');
  list.forEach(function (item) { tx.objectStore(store).put(item); });
  return new Promise(function (r) { tx.oncomplete = r; });
}
```

### 6.6 高性能可视化选型

| 场景 | 首选 | 理由 | 禁忌 |
| ------ | ------ | ------ | ------ |
| 万点以上趋势 | Canvas + 降采样（LTTB） | 绘制成本恒定 | 每点一个 SVG `<circle>` |
| 交互式图表 / 无障碍 | SVG | 可被读屏、可样式化 | 节点数 > 2000 |
| 大屏跑马灯 / 数字滚动 | CSS `transform` + `requestAnimationFrame` | GPU 合成，不重排 | `top/left` 动画 |
| 热力矩阵（时段 × 区域） | CSS Grid + 背景色阶梯 | 零依赖、可打印 | Canvas 文字缩放模糊 |
| 组织/关系图谱 | SVG + 力导向（自写简易版） | 可控、可点击 | 引入重型图库 |

**降采样（LTTB，保留趋势形态）**

```javascript
function lttb(data, threshold) {
  if (threshold >= data.length || threshold < 3) return data;
  var sampled = [data[0]], every = (data.length - 2) / (threshold - 2), a = 0;
  for (var i = 0; i < threshold - 2; i++) {
    var avgX = 0, avgY = 0, start = Math.floor((i + 1) * every) + 1;
    var end = Math.min(Math.floor((i + 2) * every) + 1, data.length);
    for (var j = start; j < end; j++) { avgX += data[j][0]; avgY += data[j][1]; }
    avgX /= (end - start) || 1; avgY /= (end - start) || 1;
    var rangeStart = Math.floor(i * every) + 1;
    var rangeEnd = Math.floor((i + 1) * every) + 1;
    var maxArea = -1, next = rangeStart;
    for (var k = rangeStart; k < rangeEnd; k++) {
      var area = Math.abs((data[a][0] - avgX) * (data[k][1] - data[a][1]) -
                          (data[a][0] - data[k][0]) * (avgY - data[a][1])) * 0.5;
      if (area > maxArea) { maxArea = area; next = k; }
    }
    sampled.push(data[next]); a = next;
  }
  sampled.push(data[data.length - 1]);
  return sampled;
}
```

### 6.7 解释型图表三件套（v3.0 新增）

| 组件 | 形态规范 | 用途 |
| ------ | ---------- | ------ |
| **Sparkline 迷你趋势线** | 无坐标轴、行内嵌入；宽 80–120px、高 20–28px；可带首尾点和极值标记 | 指标卡内的近期走势 |
| **Bullet graph 子弹图** | 一条深色横条表示实际值、一条竖线表示目标；背后深/中/浅三档色带表示差 / 合格 / 良好 | 达成率对比，比径向仪表盘省空间、不浪费墨 |
| **KPI 大数字 + delta + sparkline** | 主数值大号等宽；delta 标注同比/环比；内嵌迷你趋势线 | 管理看板核心指标 |

> **冗余编码红线**：delta 的正负不能只靠颜色，需同时用箭头（▲ / ▼）或文字（增长 / 下降）编码；成本类指标涨跌方向语义反转（涨为红），必须在口径中标注。

### 6.8 量化设计四层模型与指标卡骨架

> **一句话**：没有「目标值 / 实际值 / 达成率」的卡片，只是装饰；有口径、有对比、有趋势的卡片，才是管理工具。

```
① 指标字典            ② 采集口径              ③ 计算引擎              ④ 可视表达
┌──────────────┐   ┌──────────────┐   ┌──────────────┐   ┌──────────────┐
│ 名称/单位/口径 │ → │ 数据源/频率   │ → │ 聚合/同比/分位 │ → │ 卡片/图表/色阶 │
│ 目标值/责任人  │   │ 清洗规则/校验 │   │ 异常/评分模型  │   │ 状态灯/下钻    │
└──────────────┘   └──────────────┘   └──────────────┘   └──────────────┘
        ▲                                                          │
        └──────────── 口径回写：图表争议 → 回到指标字典校准 ──────────┘
```

**指标卡（KPI Card）标准骨架**

```
┌──────────────────────────────────────────────┐
│ 指标名称                     [口径 ⓘ]  [状态●] │
│                                              │
│  128.6 万        目标 150 万                  │  ← 主数值（大号等宽数字）
│  ▲ 12.4% 同比     ▼ 3.1% 环比                 │  ← 对比层
│  ████████████░░░░░  85.7%                    │  ← 达成率条
│  责任人：张经理 · 更新于 11-27 09:30           │  ← 溯源层
└──────────────────────────────────────────────┘
```

| 层级 | 内容 | 规范 |
| ------ | ------ | ------ |
| 主数值 | 实际值 + 单位 | 千分位；≥ 万用「万」，保留 1 位小数 |
| 对比层 | 同比 / 环比 / 目标差 | 涨跌用 `--accent-e` / `--accent-r`，但「成本类」涨为红 |
| 达成层 | 达成率条 + 百分比 | ≥100% 绿；80–99% 橙；<80% 红 |
| 溯源层 | 责任人 + 更新时间 + 口径入口 | 任何数字必须可回查 |

### 6.9 量化计算函数库

```javascript
var Q = {
  /* 达成率：目标为 0 时安全兜底 */
  rate: function (actual, target) {
    return target ? actual / target : 0;
  },
  /* 同比 / 环比 */
  yoy: function (cur, last) { return last ? (cur - last) / last : null; },
  mom: function (cur, prev) { return Q.yoy(cur, prev); },
  /* 复合增长率 */
  cagr: function (end, begin, years) {
    return begin > 0 && years > 0 ? Math.pow(end / begin, 1 / years) - 1 : null;
  },
  /* 移动平均（平滑噪声，识别趋势） */
  ma: function (arr, n) {
    return arr.map(function (_, i) {
      if (i < n - 1) return null;
      var s = 0;
      for (var j = 0; j < n; j++) s += arr[i - j];
      return s / n;
    });
  },
  /* 分位数（P50 / P90，比均值抗极值） */
  pct: function (arr, p) {
    if (!arr.length) return null;
    var a = arr.slice().sort(function (x, y) { return x - y; });
    var idx = (a.length - 1) * p;
    var lo = Math.floor(idx), hi = Math.ceil(idx);
    return lo === hi ? a[lo] : a[lo] + (a[hi] - a[lo]) * (idx - lo);
  },
  /* Z-Score 异常检测：|z| ≥ 2.5 记为异常 */
  zscore: function (arr) {
    var n = arr.length;
    if (n < 3) return arr.map(function () { return 0; });
    var mean = arr.reduce(function (s, v) { return s + v; }, 0) / n;
    var sd = Math.sqrt(arr.reduce(function (s, v) { return s + (v - mean) * (v - mean); }, 0) / n);
    return arr.map(function (v) { return sd ? (v - mean) / sd : 0; });
  },
  /* RFM 评分：R/F/M 各 1–5 分，加权后分层 */
  rfm: function (r, f, m) {
    var score = r * 0.4 + f * 0.3 + m * 0.3;
    return score >= 4.2 ? '重要价值' : score >= 3.4 ? '重要发展'
         : score >= 2.6 ? '一般维系' : '流失预警';
  },
  /* 漏斗转化：逐级留存 + 总转化 */
  funnel: function (steps) {
    return steps.map(function (v, i) {
      return { value: v, step: i ? v / steps[i - 1] : 1, total: v / steps[0] };
    });
  },
  /* 加权综合评分（0–100，权重和自动归一） */
  score: function (items) {
    var w = items.reduce(function (s, i) { return s + i.weight; }, 0);
    return w ? items.reduce(function (s, i) { return s + i.value * i.weight; }, 0) / w : 0;
  },
  /* 帕累托：累计占比，定位「关键少数」 */
  pareto: function (arr) {
    var total = arr.reduce(function (s, v) { return s + v; }, 0), acc = 0;
    return arr.slice().sort(function (a, b) { return b - a; }).map(function (v) {
      acc += v;
      return { value: v, share: total ? v / total : 0, cum: total ? acc / total : 0 };
    });
  }
};
```

**五环闭环量化示例（可直接映射到看板）**

```javascript
var rings = [
  { key: 'lead',     name: '引流', actual: 120, target: 150, weight: 0.20 },
  { key: 'return',   name: '回流', actual: 210, target: 300, weight: 0.20 },
  { key: 'lock',     name: '锁客', actual: 48,  target: 40,  weight: 0.25 },
  { key: 'expand',   name: '拓客', actual: 96,  target: 120, weight: 0.20 },
  { key: 'fission',  name: '裂变', actual: 1.7, target: 1.5, weight: 0.15 }
];
var overall = rings.reduce(function (s, r) {
  return s + Math.min(Q.rate(r.actual, r.target), 1.2) * r.weight;
}, 0);
```

### 6.10 图表选型矩阵

| 分析意图 | 图表 | 必备要素 | 典型指标 |
| ------ | ------ | ---------- | ---------- |
| 看趋势 | 折线 / 面积 | 时间轴、基线、标注峰值 | 营收、客流、完成率 |
| 看构成 | 堆叠柱 / 环形 | 总量、占比、图例排序 | 收入结构、渠道占比 |
| 看对比 | 条形（横向） | 排序、目标刻度 | 门店/区域排名 |
| 看分布 | 直方图 / 箱线 | 分箱说明、P50/P90 | 客单价、停留时长 |
| 看相关 | 散点 / 气泡 | 相关系数、趋势线 | 投入 vs 产出 |
| 看达成 | 子弹图 / 进度条 | 目标线、色阶 | 五环达成率 |
| 看路径 | 漏斗 / 桑基 | 逐级转化、流失标注 | 引流→裂变链路 |
| 看优先级 | 四象限矩阵 | 轴定义、气泡大小 | 影响度 × 紧急度 |

### 6.11 数据质量校验

| 维度 | 规则 | 失败处理 |
| ------ | ------ | ---------- |
| 完整性 | 必填字段非空 | 标红 + 汇总缺失率 |
| 唯一性 | 主键无重复 | 自动去重并记录条数 |
| 值域 | 数值在合理区间 | 钳制 + 异常清单 |
| 连续性 | 时间序列无断点 | 补 `null` 并在图上演进标注 |
| 一致性 | 跨表同口径对齐 | 阻断展示，提示口径冲突 |

```javascript
/* 数据质量分：0–100，四维加权 */
function qualityScore(rows, rules) {
  var total = rows.length || 1;
  var miss = rows.filter(function (r) {
    return rules.required.some(function (k) { return r[k] === undefined || r[k] === ''; });
  }).length;
  var bad = rows.filter(function (r) {
    return rules.ranges.some(function (rg) {
      var v = r[rg.key];
      return typeof v === 'number' && (v < rg.min || v > rg.max);
    });
  }).length;
  var idSet = {}, dup = 0;
  rows.forEach(function (r) {
    if (idSet[r[rules.pk]]) dup++; else idSet[r[rules.pk]] = 1;
  });
  return Math.max(0, Math.round(100 - (miss / total) * 45 - (bad / total) * 35 - (dup / total) * 20));
}
```

### 6.12 数字可读性规范

| 场景 | 规范 | 示例 |
| ------ | ------ | ------ |
| 大数 | 万 / 亿单位，保留 1 位小数 | `128.6 万` 而非 `1286000` |
| 比率 | 百分比保留 1 位，涨跌带符号 | `+12.4%` / `-3.1%` |
| 金额 | 千分位 + 币种符号 | `¥1,286,000` |
| 缺口 | 用「差 / 需」表达可行动信息 | `距目标还差 21.4 万` |
| 空态 | 不给 0，给原因与下一步 | `暂无数据 · 请先导入 11 月流水` |
| 更新时间 | 精确到分钟 + 时区 | `11-27 09:30 (UTC+8)` |

> 图表必须提供可访问替代：表格或文本摘要作为图表的读取后备（见 §12 降级链）。

### 6.13 性能预算（硬指标）

| 指标 | 预算 | 度量方式 |
| ------ | ------ | ---------- |
| 首屏可交互 | ≤ 1.5s（本地 `file://`） | `performance.now()` / Navigation Timing |
| 单文件体积 | ≤ 800KB（超限则外置数据） | 构建前脚本检查 |
| DOM 节点数 | ≤ 3000 | `document.getElementsByTagName('*').length` |
| 滚动帧率 | ≥ 50 FPS | DevTools Performance / `requestAnimationFrame` 采样 |
| 单次主线程任务 | ≤ 50ms | Performance 面板长任务 |
| localStorage 占用 | ≤ 2MB（预留余量） | 遍历键值累加字节 |

```javascript
/* 轻量埋点：首屏、渲染、交互三段计时 */
performance.mark('boot');
window.addEventListener('load', function () {
  performance.mark('ready');
  performance.measure('first-screen', 'boot', 'ready');
  var t = performance.getEntriesByName('first-screen')[0];
  console.log('[YYC³] 首屏 ' + Math.round(t.duration) + 'ms');
});
```

### 6.14 安全与合规基线（前端层）

| 风险 | 做法 |
| ------ | ------ |
| 密钥泄露 | 前端不落任何长期 Token；用后端签名短票据 |
| 敏感字段 | 姓名/手机号默认脱敏（`138****8888`），导出前二次确认 |
| 存储越权 | `localStorage` 仅存非敏感配置；业务数据进 IndexedDB 并做来源校验 |
| XSS | 一律 `textContent` / `escapeHTML()`，禁止拼接用户输入进 `innerHTML` |
| 外链跳转 | `rel="noopener noreferrer"`，`target="_blank"` |

> 第三方与用户生成内容的隔离分级，见 §8。

---

## 七、动画 · 动效规范

### 7.1 核心原则

动画服务于「状态变化的理解」，不是装饰。可复用的动画决策只有三条：

1. **能交给合成器的不交给主线程**：优先合成器可处理的属性，避免触发回流重排。
2. **能交给平台的不交给库**：优先浏览器原生能力（View Transitions、CSS transition/animation），不引入动画库。
3. **能降级的不硬撑**：所有动画必须有 `prefers-reduced-motion` 降级路径。

### 7.2 属性、时长与缓动

- 优先动画 `opacity` 和 `transform`（含 `translate` / `scale` / `rotate`）；**避免**对 `width`、`height`、`top`、`left` 做动画，后者会触发布局回流和掉帧。
- 过渡时长建议 **300–500ms**；缓动使用 `cubic-bezier(0.4, 0, 0.2, 1)`。
- 入场动画 300–600ms、`ease-out`；高频反馈（hover / 按压）150–250ms。

```css
.card { transition: transform 0.25s cubic-bezier(0.4, 0, 0.2, 1),
                    opacity 0.25s cubic-bezier(0.4, 0, 0.2, 1); }
```

### 7.3 可复用模式：View Transitions

**同文档 SPA 切换**：

```javascript
document.startViewTransition(function () {
  updateDOM(); // 切换视图 / 更新 DOM
});
```

**跨文档导航**：在参与转场的页面中加入：

```css
@view-transition { navigation: auto; }

@media (prefers-reduced-motion: reduce) {
  @view-transition { navigation: none; }
}
```

**典型故障与解法**：跨文档转场的典型故障是「新页面还没准备好，动画已经开始」。解法：

- 对影响首屏布局的 `<script>` 加 `blocking="render"`；
- 对需要等待的 DOM 元素使用 `<link rel="expect" href="#element-id" blocking="render">`；
- 只封堵首屏关键资源，不封堵分析、广告等第三方加载器。

```html
<script type="module" blocking="render">
  document.documentElement.dataset.theme =
    localStorage.getItem('theme') || 'light';
</script>
```

### 7.4 既有动效规范表（v2.1 基线）

| 动画 | 触发 | 时长 | CSS |
| ------ | ------ | ------ | ----- |
| 卡片入场 | 页面加载 | 0.4s | `@keyframes fadeUp { opacity:0→1, translateY(10px→0) }` |
| 卡片悬浮 | `:hover` | 0.25s | `transition: transform 0.25s ease; transform: translateY(-2px)` |
| 侧边栏滑动 | toggle | 0.3s | `transition: transform 0.3s ease` |
| 进度条填充 | 自动 | 0.6s | `transition: width 0.6s ease` |
| 步骤展开 | click | 0.3s | `transition: max-height 0.3s ease` |
| 脉冲点 | 自动循环 | 2s | `@keyframes pulse-dot { opacity 1→0.3→1 }` |
| Hero 光晕 | 自动循环 | 8s | `@keyframes pulse { opacity 0.5→1→0.5 }` |
| 按钮反馈 | `:hover` | 0.2s | `transition: 0.2s` |

### 7.5 数据动画红线

1. **柱状图必须从零基线向上生长**，不能从上往下落。
2. 入场动画 300–600ms、`ease-out`，**且只在首次渲染时播放**，重渲染不重播。
3. 始终放在 `prefers-reduced-motion` 门控之下；用户开启减弱动效后，数据直接呈现终态。

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

### 7.6 动画红线清单

- ✕ 不要在 `:hover` 或高频触发的交互中对会触发布局的属性做动画。
- ✕ 不要无条件播放反复入场动画（每次路由切换、每次重渲染都重播）。
- ✕ 不要在主线程用 JS 逐帧修改布局属性做动画。
- ✓ 所有动画必须有 `prefers-reduced-motion` 降级路径。

---

## 八、嵌入 · 隔离 · 离线可用与安全分级

### 8.1 核心原则：隔离强度决定嵌入方案

**先澄清一个常见误解**：Web Components + Shadow DOM 提供的是 DOM 结构和样式的封装，**不是 JavaScript 执行环境的隔离**。组件代码仍然运行在主页面的全局上下文中，可以访问 `window`、`document`、`localStorage` 和 Cookie。`{ mode: 'closed' }` 的 Shadow DOM 可以阻止外部代码访问内部 DOM，但不能阻止内部代码访问全局对象。

### 8.2 隔离方案决策表

| 需求 | 推荐方案 | 关键约束 |
| ------ | ---------- | ---------- |
| 彻底隔离不可信第三方内容 | `<iframe sandbox>` | 只开必要权限；**不要同时加 `allow-scripts` 和 `allow-same-origin`**，否则嵌入内容可能自行解除沙箱 |
| 可信内部组件，追求性能与样式封装 | Web Component + 关闭模式 Shadow DOM + 严格 CSP | CSP 限制 `script-src`、禁用 `unsafe-eval` / `unsafe-inline`；Cookie 设 `HttpOnly`、`SameSite=Strict` |
| 计算密集型组件（图表 / 数据处理） | Web Worker + Shadow DOM / OffscreenCanvas | Worker 无法访问 DOM 和 Cookie，逻辑与渲染分离 |

### 8.3 iframe sandbox 约束

```html
<!-- 最小权限原则：能不给的能力就不给 -->
<iframe
  sandbox="allow-forms allow-popups"
  src="https://trusted.example.com/embed"
  title="第三方报表嵌入">
</iframe>
```

| 规则 | 说明 |
| ------ | ------ |
| 权限最小化 | 只开放功能必需的 token；默认不带任何权限时页面为纯静态沙箱 |
| 禁止组合 | `allow-scripts` 与 `allow-same-origin` 不得同时授予，否则内嵌脚本可移除自身 `sandbox` 属性 |
| 标题可读 | `iframe` 必须带 `title`，供屏幕阅读器识别用途 |
| 通信受控 | 跨域交换数据统一走 `postMessage`，校验来源（见 §8.6） |

### 8.4 Web Component + Shadow DOM + CSP

```javascript
class Yyc3Metric extends HTMLElement {
  constructor() {
    super();
    var shadow = this.attachShadow({ mode: 'closed' }); // 外部不可查内部 DOM
    shadow.innerHTML = '<style>/* 组件样式封闭 */</style><div class="metric"></div>';
  }
}
customElements.define('yyc3-metric', Yyc3Metric);
```

配套 CSP 基线（落地由部署侧配合，单文件内联脚本需在 CSP 白名单中显式放行）：

```
Content-Security-Policy:
  default-src 'self';
  script-src 'self';
  style-src 'self' 'unsafe-inline';   /* 单文件内联样式例外，按需评估 */
  object-src 'none';
  base-uri 'none';
  frame-src 'self' https://trusted.example.com;
```

> 注意：`unsafe-inline` / `unsafe-eval` 应尽量禁用；单文件 HTML 因内联样式存在，样式层可保留受限例外，脚本层不放开。

### 8.5 Web Worker 与 OffscreenCanvas

- 聚合、分位、排序、异常检测等密集计算放入 Worker，主线程只接收结果对象。
- 绘制密集图表时优先 OffscreenCanvas，把渲染也移出主线程；Worker 内无法访问 DOM、Cookie 和 `localStorage`，需要的数据通过 `postMessage` 传入。

### 8.6 跨域通信：postMessage

跨域 iframe 与主页面之间的数据交换，统一走 `postMessage`，**不依赖共享全局变量或直接 DOM 操作**；接收端必须校验 `origin` 与消息结构。

```javascript
/* 父页面 */
iframe.contentWindow.postMessage({ type: 'filter', payload: { cat: 'ops' } }, 'https://trusted.example.com');

/* 子页面 / 父页面接收 */
window.addEventListener('message', function (e) {
  if (e.origin !== 'https://trusted.example.com') return; // 来源校验
  if (!e.data || typeof e.data.type !== 'string') return; // 结构校验
  // 处理消息
});
```

### 8.7 嵌入红线

- ✕ 不要默认认为 Shadow DOM 等于沙箱；它封不住全局对象与存储访问。
- ✕ 不要把用户上传的组件 / HTML 不加隔离直接注入主页面。
- ✕ 不要给 iframe 同时授予 `allow-scripts` 和 `allow-same-origin`。
- ✓ 不可信内容 → `iframe sandbox`；可信组件 → Shadow DOM + CSP；密集计算 → Worker。

### 8.8 链路闭环保障：离线可用（PWA · Service Worker · IndexedDB · Background Sync）

> **定义**：网络是增强而非前提。离线可用要求「断网不宕机、恢复秒同步」——静态资源本地缓存、业务数据本地优先写、网络恢复自动上传，三者构成一条不依赖网络的业务闭环。本维度源自运维现场（地下室、包厢深处等网络死角）与单文件离线交付的实证，是对 §9 路线图 v4.0「离线协作」的规范落地。

#### 8.8.1 Service Worker（缓存静态资源）

**定义**：拦截网络请求、缓存 App Shell（HTML / CSS / JS / 字体）的浏览器后台脚本，实现完全无网状态下页面秒开。

| 项 | 规范 |
| --- | --- |
| 注册 | 内联或同源 `navigator.serviceWorker.register('sw.js')`；`file://` 下自动跳过（SW 仅 http/https） |
| 缓存策略 | `install` 阶段 `cache.addAll(ASSETS)` 预缓存壳层；`fetch` 阶段 `caches.match` 优先、网络回退 |
| 版本 | `CACHE_NAME = '{app}-v{n}'`，变更即改名，避免陈旧缓存 |
| 降级 | 不支持 SW 时直接走普通 HTTP，页面仍可读 |

```js
// sw.js 核心片段
const CACHE_NAME = 'yyc3-app-v1';
const ASSETS = ['/', '/index.html', '/styles.css', '/app.js'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(ASSETS)));
});
self.addEventListener('fetch', (e) => {
  e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request)));
});
```

#### 8.8.2 IndexedDB（离线业务数据）

**定义**：浏览器内置的结构化大容量本地数据库，用于离线业务数据持久化，是 localStorage 之外的大体量 / 二进制备份层。

| 项 | 规范 |
| --- | --- |
| 写优先 | 所有「发现 / 录入 / 拍照留证」操作优先写入本地，并标记 `syncStatus: 'pending'` |
| 乐观更新 | 写入成功后立即更新 UI（`tx.oncomplete` 触发），不等待网络 |
| 键值 | 事务化读写（`transaction('store', 'readwrite')`）；数据对象统一携带 `syncStatus` 字段 |
| 降级 | 不支持 IndexedDB 时回退 localStorage，静默降级不报错 |

```js
function createOfflineTask(data) {
  const req = indexedDB.open('Yyc3DB', 1);
  req.onsuccess = (e) => {
    const db = e.target.result;
    const tx = db.transaction('tasks', 'readwrite');
    tx.objectStore('tasks').put({ ...data, syncStatus: 'pending' }); // 强制标记待同步
    tx.oncomplete = () => { showToast('已离线暂存，网络恢复后自动同步'); updateUI(data); };
  };
}
```

#### 8.8.3 Background Sync（网络恢复自动上传）

**定义**：监听网络恢复信号，触发本地待同步队列的自动上传，实现「恢复秒同步」。

| 项 | 规范 |
| --- | --- |
| 触发 | `navigator.onLine === true`（或 `online` 事件）触发同步队列 |
| 冲突 | 若记录已被他人认领 / 修改，依**服务端时间戳优先**原则合并，本地不覆盖远端 |
| 队列 | `syncStatus: 'pending'` 记录按时间序入队，逐条上送，失败保留 pending 待下轮 |
| 反馈 | 同步完成后 Toast 提示「已离线暂存，网络恢复后自动同步」→「已同步」 |

#### 8.8.4 离线闭环红线

- ✓ 静态资源走 SW 缓存；业务数据走 IndexedDB；恢复上传走 Background Sync，三者各司其职。
- ✓ 所有离线能力必须带降级路径：无 SW / 无 IndexedDB / 无 `navigator.onLine` 时页面仍可读可写。
- ✕ 不要用 localStorage 存大体量 / 二进制数据（容量 5MB 级、仅同步字符串）。
- ✕ 不要离线优先覆盖远端更新：合并必须以服务端时间戳为仲裁。

---

## 九、技术演进路线图

```
v1.0 视觉基线        v2.0 数据驱动        v3.0 枢纽互联        v4.0 离线协作        v5.0 智能体
┌──────────┐      ┌──────────┐      ┌──────────┐      ┌──────────┐      ┌──────────┐
│ 单文件    │  →   │ JSON 数据 │  →   │ 多页导航  │  →   │ PWA +    │  →   │ AI 问答   │
│ 暗色主题  │      │ 指标量化  │      │ 深链路由  │      │ 增量同步  │      │ 自动洞察  │
└──────────┘      └──────────┘      └──────────┘      └──────────┘      └──────────┘
   已完成             已完成             已完成             规划中             规划中
```

| 阶段 | 核心能力 | 关键技术 | 验收标准 |
| ------ | ---------- | ---------- | ---------- |
| **v1.0 视觉基线** | 统一令牌、卡片、折叠、主题 | CSS 变量、`localStorage`、`backdrop-filter` | 新页面 1 小时内可套用模板 |
| **v2.0 数据驱动** | 数据与视图分离、量化指标 | 内嵌 JSON、`fetch`、量化函数库 | 改数据不改结构；指标有目标/实际/达成 |
| **v3.0 枢纽互联** | 页面注册、跳转衔接、深链 | `PAGES[]` 注册表、`#/page/{id}`、导入导出 | 任一页面 ≤ 2 次点击可达 |
| **v4.0 离线协作** | PWA、离线缓存、多端同步 | Service Worker、IndexedDB、CRDT/增量 | 断网可用；两端差异可合并 |
| **v5.0 智能体** | 对话式查询、异常自动归因 | LLM API、向量检索、规则引擎 | 自然语言问数返回图表 + 口径 |

> 注：本文档版本号与产品代际路线并行——文档 v3.0 对应产品 v3.0 阶段的设计基线，五维现代基线在本代并入规范。

**演进纪律**

1. 每一代只增加「一层」，不推倒重来；旧页面必须能在新枢纽中继续打开。
2. 数据契约先行：先定指标字典与字段口径，再写可视化。
3. 任何新增能力必须附带「降级方案」：无网络、无 API、无权限时仍可读。
4. 页面数量增长时，优先做「注册与检索」（枢纽），而不是复制导航代码。

---

## 十、多页面衔接枢纽（HUB）规范

> **产物**：`YYC3-HTML-HUB.html` —— 零依赖单文件导航枢纽。
> **能力**：填写「名称 + 地址/路径」即可新增页面按钮；卡片可编辑、删除、拖拽排序、导入导出、断链检查。

### 10.1 四层导航架构

```
L0  YYC3-HTML-HUB.html（总枢纽 · 本文件）
│
├─ L1  域（分类）        技术规范 / NVIDIA 智库 / 知识库 / 经管运维 / AI FAmily / 洛阳地矿
│   │
│   ├─ L2  页面          YYC3-KNOWLEDGE-BASE.html、DGX-SPARK-HUB.html …
│   │   │
│   │   └─ L3  深链      页面内 #/doc/{id}、#/sec/{id}、?tab=xxx
│   │
│   └─ L2  外部链接      https://…（新标签打开，rel="noopener"）
│
└─ 回跳：每个 L2 页面提供「返回枢纽」入口 → ../YYC3-HTML-HUB.html
```

**跳转原则**：枢纽只做「登记与分发」，不复制子页面的内部导航；子页面只保留「返回枢纽」与「返回所属域」两个固定入口，兄弟页面联动走数据契约而非硬编码链接。

### 10.2 页面注册数据结构（PAGES）

```javascript
var PAGES = [
  {
    id: 'p-kb-base',                 // 唯一键（自定义页自动生成 p-{timestamp}）
    title: 'YYC³ 知识库',            // 必填：显示名称
    path: 'YYC3-KNOWLEDGE-BASE.html',// 必填：相对本页路径或 http(s) 地址
    cat: 'knowledge',                // 分类 key
    icon: '📚',                      // emoji 图标
    desc: '项目知识资产总入口',        // 可选：一句话说明
    tags: ['知识库', '检索'],         // 可选：检索标签
    target: 'blank',                 // blank | self
    order: 10,                       // 排序权重
    custom: false,                   // true = 用户新增
    updatedAt: '2026-11-27T09:30:00+08:00'
  }
];
```

### 10.3 新增页面的最小交互

```
┌─ 添加页面 ────────────────────────────────┐
│ 页面名称 *  [__________________________]  │
│ 地址/路径 * [__________________________]  │
│            支持相对路径、http(s)://、#锚点 │
│ 分类        [选择已有 ▾ | 新建分类______] │
│ 图标        [😀]  描述 [________________] │
│ 标签        [逗号分隔____________________] │
│ 打开方式    (•) 新标签  ( ) 当前页        │
│                                           │
│              [取消]        [保存并打开]    │
└───────────────────────────────────────────┘
```

**校验规则**

| 规则 | 说明 | 失败提示 |
| ------ | ------ | ---------- |
| 必填 | 名称、路径不可为空 | 输入框标红 + 聚焦 |
| 协议白名单 | 允许相对路径、`http(s)://`、`#`、`mailto:` | 拒绝 `javascript:` |
| 去重 | 同路径已登记时提示 | 「该路径已存在，是否编辑？」 |
| 自引用 | 不允许指向枢纽自身 | 「无需登记本页」 |
| 路径规范化 | 去除首尾空格、反斜杠转 `/` | 自动修正 |

### 10.4 存储与迁移契约

| 键 | 内容 | 说明 |
| ------ | ------ | ------ |
| `yyc3:hub:pages:v1` | 自定义页面数组 JSON | 与内置种子数据合并渲染 |
| `yyc3:hub:order:v1` | 页面 id 顺序数组 | 拖拽排序结果 |
| `yyc3:hub:cats:v1` | 自定义分类数组 | `{key,name,color,icon}` |
| `yyc3:theme` | `light` / `dark` | 与全系页面共用，跨页保持 |

> 与 §2 一致：主题键沿用 `yyc3:theme`；业务键统一 `yyc3:{domain}:{key}:v1`。

### 10.5 深链协议

| 深链 | 行为 | 示例 |
| ------ | ------ | ------ |
| `#/page/{id}` | 高亮并滚动到该页面卡片 | `YYC3-HTML-HUB.html#/page/p-kb-base` |
| `#/cat/{key}` | 切换分类筛选 | `#/cat/ops` |
| `#/search/{kw}` | 带入搜索词 | `#/search/看板` |
| `#/add` | 直接打开「添加页面」弹窗 | `#/add` |
| `#/preview/{id}` | 内嵌预览（iframe） | `#/preview/p-kb-base` |

**实现要点**：`hashchange` 监听 + `history.replaceState` 防回退噪音；未知 hash 静默回落首页，不报错。

### 10.6 断链治理

| 步骤 | 动作 | 说明 |
| ------ | ------ | ------ |
| 1 | 登记时静态校验 | 协议白名单 + 扩展名检查（`.html` / `.htm` / 无扩展名） |
| 2 | 「检查链接」批量探测 | `fetch(path, { method: 'HEAD' })`，超时 3s |
| 3 | 状态标注 | 🟢 可达 / 🔴 不可达 / ⚪ 未检测 / 🟡 本地环境不可探测 |
| 4 | 修复 | 点击卡片「编辑」更新路径；或删除失效项 |
| 5 | 导出留痕 | 导出 JSON 纳入版本管理，作为页面清单基线 |

> **注意**：`file://` 协议下浏览器禁止 `fetch` 本地文件，断链检查会返回「本地环境不可探测」，请用 `python3 -m http.server` 启动本地服务后检测。

### 10.7 子页面接入约定

每个纳入枢纽的页面，建议在 `<head>` 与本页顶部各加一处标记，便于枢纽识别与用户回跳：

```html
<!-- ① head 元信息：声明所属域与枢纽位置 -->
<meta name="yyc3:hub" content="../YYC3-HTML-HUB.html">
<meta name="yyc3:domain" content="knowledge">

<!-- ② 顶栏固定入口：返回枢纽 -->
<a class="hub-back" href="../YYC3-HTML-HUB.html" title="返回 YYC³ HTML 枢纽">← 枢纽</a>

<!-- ③ 可选：接收枢纽带来的高亮参数 -->
<script>
  var from = new URLSearchParams(location.search).get('from');
  if (from === 'hub') document.body.classList.add('from-hub');
</script>
```

### 10.8 枢纽验收清单

- [ ] 填写「名称 + 路径」即可新增，保存后立即出现在网格
- [ ] 新增项刷新后仍在（`localStorage` 持久化）
- [ ] 卡片支持编辑、删除（删除需二次确认）
- [ ] 支持拖拽排序且顺序持久化（拖拽需配非拖拽替代，见 §5.4）
- [ ] 支持 JSON 导入/导出，导入前校验结构
- [ ] 搜索支持全角/半角与中文逐字匹配
- [ ] 分类筛选与深链 `#/cat/{key}` 一致
- [ ] 断链检查在 http 环境可用，file 环境给出明确提示
- [ ] 375px 宽度无横向滚动；主题切换跨页保持
- [ ] 外部链接一律 `target="_blank" rel="noopener noreferrer"`

---

## 十一、统一图标与品牌主题扩展

> **来源判定**：《YYC³ 自定义主题设计》v2.1 中约 60% 的内容可借鉴，30% 需改造，10% 不适用。
> **本章目标**：把「功能组件」的图标语言收敛成一套可注册、可校验、可跨页复用的模块。

### 11.1 借鉴判定表

| 来源内容 | 判定 | 本规范落地方式 |
| ------ | ------ | ---------- |
| 语义化颜色变量（OKLch） | ✅ 借鉴 | 设计期用 OKLch 调色，交付统一 HEX；语义仍走 `--accent-*` |
| 字号 / 字重阶（xs–5xl） | ✅ 借鉴 | 裁剪为 `--fs-xs`–`--fs-3xl` + `--fw-*`（见 §2.4） |
| 间距 / 圆角 / 阴影阶 | ✅ 借鉴 | 4px 基准；圆角 6 级；阴影 5 级（见 §2.4） |
| 品牌元素（Logo / 标语 / 标题 / 版权） | ✅ 借鉴 | 统一 `BRANDING` 对象（见 §11.8） |
| 主题 JSON 导入导出 + 版本 | ✅ 借鉴 | `yyc3:theme:custom:v1`；IndexedDB 存快照，最多 50 版 |
| WCAG AA/AAA 对比度检测 | ✅ 借鉴 | 内置 `contrast()`（见 §11.9）+ 发布前校验 |
| 实时预览 / 分屏对比 / 断点预览 | 🔧 改造 | 单文件内改 CSS 变量即时生效；375 / 768 / 1440 三档自检 |
| 字体上传（IndexedDB） | 🔧 改造 | 仅作可选能力；默认只用系统字体栈，保证离线与体积 |
| React 组件 / Zustand 状态库 | ❌ 不采用 | 违背零依赖单文件原则，改为原生 JS + CSS 变量 |
| Logo / 背景视频上传 | 🔧 改造 | 单文件优先 SVG data URI，避免外链与体积膨胀 |

**结论**：值得借鉴的是「**令牌分层 + 语义命名 + 可导入导出 + 可访问性校验**」这套方法，而不是它的工程栈。

### 11.2 图标体系三层

```
┌─────────────────────────────────────────────────────────────┐
│ ① 功能图标（Functional）  线性 SVG · 24 网格 · currentColor    │
│    用于：按钮、导航、工具栏、表格操作、状态提示                    │
├─────────────────────────────────────────────────────────────┤
│ ② 状态标识（Status）      圆点 / 徽标 / 进度                   │
│    用于：可达性、完成度、风险等级（必须配文字或 title）             │
├─────────────────────────────────────────────────────────────┤
│ ③ 内容图标（Content）     emoji / 插画                        │
│    用于：卡片主题、分类、空态插画（不承载操作语义）                 │
└─────────────────────────────────────────────────────────────┘
```

| 层 | 允许的形态 | 禁止 | 理由 |
| ------ | ---------- | ------ | ------ |
| 功能图标 | 内联 SVG symbol | emoji、位图、字体图标 | 需可着色、可缩放、跨平台一致 |
| 状态标识 | 8px 圆点 + 文案 | 仅用颜色区分 | 色盲可用性 |
| 内容图标 | emoji（固定字号） | 用 emoji 表示删除/导出等操作 | 字形随系统变化，语义不稳定 |

### 11.3 图形规格

| 参数 | 值 | 说明 |
| ------ | ------ | ------ |
| 视图框 | `0 0 24 24` | 统一网格，便于对齐 |
| 描边 | `1.75` | 小尺寸下仍清晰；不随缩放改描边 |
| 端点 / 连接 | `round` / `round` | 柔和、与圆角体系一致 |
| 填充 | `none` | 线性风格，避免实心块过重 |
| 颜色 | `currentColor` | 由父级 `color` 控制；SVG 内禁止硬编码 |
| 尺寸阶 | 14 / 16 / 18 / 24 / 32 | 对应 `--icon-xs/sm/md/lg/xl` |
| 对齐 | `vertical-align: -0.15em` | 与文字基线协调 |
| 间距 | 图标与文字 `6px` | `gap: 6px`，不用 margin 拼接 |

### 11.4 功能图标注册表

> 命名用「语义」而非「形状」：`download` 而不是 `arrow-down`；新增图标只追加，不改名。

```javascript
var ICONS = {
  search:   '<circle cx="11" cy="11" r="7"/><path d="M16.5 16.5 21 21"/>',
  plus:     '<path d="M12 5v14M5 12h14"/>',
  edit:     '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  trash:    '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/>',
  eye:      '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  download: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
  upload:   '<path d="M12 21V9M7 14l5-5 5 5M4 3h16"/>',
  refresh:  '<path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 3v6h-6"/>',
  link:     '<path d="M9 15l6-6"/><path d="M10.5 6.5 12 5a4 4 0 0 1 6 6l-1.5 1.5"/><path d="M13.5 17.5 12 19a4 4 0 0 1-6-6l1.5-1.5"/>',
  menu:     '<path d="M4 7h16M4 12h16M4 17h16"/>',
  close:    '<path d="M6 6l12 12M18 6 6 18"/>',
  moon:     '<path d="M21 12.8A8.5 8.5 0 1 1 11.2 3 7 7 0 0 0 21 12.8Z"/>',
  sun:      '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/>',
  chevron:  '<path d="M9 6l6 6-6 6"/>',
  back:     '<path d="M19 12H5M12 19l-7-7 7-7"/>',
  check:    '<path d="M4 12l5 5L20 6"/>',
  alert:    '<path d="M12 3 22 21H2Z"/><path d="M12 9v5M12 17h.01"/>',
  info:     '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  copy:     '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',
  share:    '<path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7"/><path d="M16 6l-4-4-4 4M12 2v14"/>',
  filter:   '<path d="M3 4h18l-7 8v6l-4 2v-8L3 4Z"/>',
  external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5H5V6h5"/>'
};

function renderIcon(name, size, label) {
  var body = ICONS[name];
  if (!body) return '';
  var a11y = label
    ? 'role="img" aria-label="' + label + '"'
    : 'aria-hidden="true" focusable="false"';
  return '<svg class="ic" width="' + (size || 18) + '" height="' + (size || 18) +
    '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" ' +
    'stroke-linecap="round" stroke-linejoin="round" ' + a11y + '>' + body + '</svg>';
}
```

**安全**：`renderIcon()` 只接受注册表中的 key，禁止把用户输入拼进 SVG。

### 11.5 功能语义映射（唯一对应）

| 功能 | icon key | 中文文案 | 使用位置 |
| ------ | ------ | ---------- | ---------- |
| 搜索 | `search` | 搜索 | 侧边栏 / 顶栏输入框 |
| 新增 | `plus` | 添加 / 新建 | 顶栏、空态、分组标题 |
| 编辑 | `edit` | 编辑 | 卡片操作、表格行 |
| 删除 | `trash` | 删除 / 移除 | 卡片操作（需二次确认） |
| 预览 | `eye` | 预览 | 卡片操作 |
| 导出 | `download` | 导出 | 顶栏、数据面板 |
| 导入 | `upload` | 导入 | 顶栏、数据面板 |
| 重置 | `refresh` | 重置 / 刷新 | 顶栏、设置面板 |
| 检查链接 | `link` | 检查 | 枢纽顶栏 |
| 菜单 | `menu` | 菜单 | 移动端顶栏 |
| 关闭 | `close` | 关闭 | 弹窗、抽屉 |
| 主题 | `moon` / `sun` | 深色 / 浅色 | 顶栏 |
| 进入 | `chevron` | 打开 / 查看 | 卡片、列表行 |
| 返回 | `back` | 返回 | 详情页、枢纽回跳 |
| 完成 | `check` | 完成 / 已保存 | 步骤、Toast |
| 警告 | `alert` | 警告 | 表单、危险操作 |
| 提示 | `info` | 说明 / 口径 | 指标卡、帮助 |
| 复制 | `copy` | 复制 | 代码块、链接 |
| 分享 | `share` | 分享 | 页面操作 |
| 筛选 | `filter` | 筛选 | 列表工具栏 |
| 外链 | `external` | 新标签打开 | 外链按钮 |

> **一致性约束**：同一功能在任意页面必须使用同一 key 与同一文案；如需改图标，走「注册表版本升级」，不在单页临时替换。

### 11.6 功能组件应用矩阵

| 组件 | 图标尺寸 | 容器 | 规则 |
| ------ | ---------- | ------ | ------ |
| 图标按钮 `.icon-btn` | 18 | 34×34 / 移动 44×44 | 必须有 `aria-label` + `title` |
| 主按钮（带文字） | 16 | 高 34 | 图标左、文字右，间距 6px |
| 输入框前缀 | 16 | — | 使用 `--text3`，聚焦时随边框变亮 |
| 侧边导航 | 18 | 行高 34 | 激活态用 `--accent-v`，不只靠背景色 |
| 卡片头图标 | 22–24 | 40×40，圆角 10 | 背景 `--surface-hover`，内容图标可用 emoji |
| 标签 / 徽章 | 12–14 | 高 20 | 图标不单独承担语义，需带文字 |
| 状态点 | 8（圆） | — | 颜色 + `title` + 文案三重表达 |
| 表格操作列 | 16 | 28×28 | 危险操作靠右，红色仅 hover 出现 |
| 空态 | 32–48 | — | 插画/emoji + 一句原因 + 一个行动按钮 |
| Toast | 16 | — | 成功/警告/错误图标 + 文案，不只用颜色 |

### 11.7 交互与无障碍规则

1. 图标按钮必须提供 `aria-label`；同一区域多个图标按钮的文案不得重复。
2. 纯装饰图标一律 `aria-hidden="true"`，避免读屏重复播报。
3. 键盘焦点必须可见：`:focus-visible { outline: 2px solid var(--accent-v); outline-offset: 2px; }`。
4. 移动端点击热区 ≥ 44×44（可通过伪元素扩大，不放大图形）。
5. 图标与背景对比度 ≥ 3:1（WCAG 1.4.11 非文本对比度）。
6. 禁用态同时降低透明度并设 `cursor: not-allowed`，不能只变灰。
7. 加载态使用旋转动画 + `aria-busy="true"`，并在 `prefers-reduced-motion` 下停止旋转。
8. 禁止仅用图标表达「成功/失败/风险」，必须配文字、`title` 或 `aria-label`。
9. 同一按钮内不混用 emoji 与 SVG；同一页面不混用两套线性风格。
10. 危险操作图标必须与二次确认绑定，且默认不聚焦。

### 11.8 品牌与主题配置（借鉴后改造）

```javascript
var BRANDING = {
  title: 'YYC³',
  slogan: {
    zh: '言启象限 | 语枢未来',
    en: 'Words Initiate Quadrants, Language Serves as Core for Future'
  },
  subSlogan: {
    zh: '万象归元于云枢 | 深栈智启新纪元',
    en: 'All things converge in cloud pivot; Deep stacks ignite a new era of intelligence'
  },
  contact: { email: 'admin@0379.email', website: 'https://yanyucloudcube.com' },
  copyright: { year: 2026, owner: 'YanYuCloudCube™', license: 'MIT' }
};
```

**主题包结构（导入 / 导出同一格式）**

```json
{
  "version": "3.0.0",
  "name": "宇宙之夜 · 定制",
  "type": "dark",
  "tokens": {
    "colors": {
      "accent-v": "#8b5cf6",
      "accent-c": "#06b6d4",
      "bg": "#0a0a0f",
      "bg2": "#12121a",
      "text": "#f1f1f6"
    },
    "font": { "fs-base": "14px", "fw-semibold": "600" },
    "layout": { "radius-md": "12px", "space-4": "16px" },
    "icons": { "stroke": 1.75, "size": 18 }
  },
  "branding": {
    "title": "YYC³",
    "sloganZh": "言启象限 | 语枢未来",
    "logo": "data:image/svg+xml,..."
  },
  "updatedAt": "2026-12-05T10:00:00+08:00"
}
```

```javascript
/* 应用主题：只写变量，不写组件样式 */
function applyTheme(theme) {
  var root = document.documentElement;
  var t = theme.tokens || {};
  ['colors', 'font', 'layout'].forEach(function (group) {
    Object.keys(t[group] || {}).forEach(function (k) {
      root.style.setProperty('--' + k, t[group][k]);
    });
  });
  if (theme.type) root.classList.toggle('light', theme.type === 'light');
  localStorage.setItem('yyc3:theme:custom:v1', JSON.stringify(theme));
}

/* 读取：页面首帧前执行，防止闪烁 */
function initCustomTheme() {
  try {
    var saved = JSON.parse(localStorage.getItem('yyc3:theme:custom:v1'));
    if (saved) applyTheme(saved);
  } catch (e) { /* 静默降级到默认令牌 */ }
}
```

| 能力 | 存储 | 限制 |
| ------ | ------ | ------ |
| 当前自定义主题 | `yyc3:theme:custom:v1` | 单条，覆盖默认令牌 |
| 主题快照 / 版本 | IndexedDB `yyc3-theme / versions` | 最多 50 版，超出按时间淘汰 |
| 主题导入导出 | JSON 文件 | 导入前校验 `version` 与 `tokens` 结构 |
| 对比预览 | 临时 DOM 变量作用域 | 不改全局，关闭即还原 |

> **单文件约束**：主题包必须能随 HTML 一起邮件传输，因此 Logo 使用 SVG data URI，背景优先纯色或渐变，不引用本地绝对路径。

### 11.9 对比度自检

```javascript
function luminance(hex) {
  var c = hex.replace('#', '');
  if (c.length === 3) c = c.split('').map(function (x) { return x + x; }).join('');
  var rgb = [0, 2, 4].map(function (i) { return parseInt(c.substr(i, 2), 16) / 255; });
  var a = rgb.map(function (v) {
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
}
function contrast(a, b) {
  var l1 = luminance(a), l2 = luminance(b);
  return ((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)).toFixed(2);
}
/* 验收：正文 ≥ 4.5，大字号 ≥ 3.0，图标/边框 ≥ 3.0 */
```

| 组合 | 最低要求 | 检查对象 |
| ------ | ---------- | ---------- |
| `--text` / `--bg` | ≥ 7.0（AAA） | 正文、标题 |
| `--text2` / `--bg` | ≥ 4.5（AA） | 次要文字 |
| `--text3` / `--bg` | ≥ 3.0 | 辅助文字、占位符（仅非关键信息） |
| 图标 / 卡片背景 | ≥ 3.0 | 功能图标 |
| 按钮文字 / 按钮底色 | ≥ 4.5 | 主按钮、危险按钮 |

### 11.10 图标模块验收清单

- [ ] 所有功能控件使用 SVG 图标，不使用 emoji 承载操作
- [ ] 图标统一 `24×24 / 1.75 / currentColor`，无内联硬编码颜色
- [ ] 同一语义仅一个 icon key，跨页面命名一致
- [ ] 图标按钮具备 `aria-label`、`title`、`:focus-visible`
- [ ] 移动端热区 ≥ 44×44
- [ ] 图标与背景对比度 ≥ 3:1，正文 ≥ 4.5:1
- [ ] 状态表达不依赖单一颜色
- [ ] 危险操作图标与二次确认绑定
- [ ] `prefers-reduced-motion` 下加载动画降级
- [ ] 主题包可导出 / 导入，且首帧无闪烁

---


## 十二、跨维度降级链

每个维度都有必须存在的「低能力路径」：

| 维度 | 低能力路径 | 落地要求 |
| ------ | ---------- | ---------- |
| **动画** | `prefers-reduced-motion` 下关闭非必要动效 | 入场、循环、转场全部降级为终态直显；保留必要的状态反馈 |
| **数据** | 提供表格或文本摘要作为图表的可访问替代 | 图表旁附数据表或文字结论；Canvas 图表补 aria-label 与数值摘要 |
| **参与** | 拖拽必须有非拖拽替代 | 按钮 / 两步选择操作；键盘可完成全部核心流程 |
| **空间** | 容器查询不受支持时回退到合理默认布局 | 单列 / 全宽默认；内在尺寸与 `clamp()` 保证窄屏不溢出 |
| **嵌入** | 不支持高级隔离时拒绝加载不可信内容 | 不降级到不安全注入；显示空态与原因，而非放行第三方脚本 |

**通用降级纪律**

1. 无网络：静态内嵌数据可读，核心流程不依赖在线接口。
2. 无 API：本地 `localStorage` / IndexedDB 兜底，标注数据为本地快照。
3. 无权限：敏感字段脱敏或隐藏，给出申请入口，不报错白屏。
4. 特性不支持：先检测特性（`if ('container' in CSS)` / `typeof Worker !== 'undefined'`），再走回退，不假设浏览器能力。

---

## 十三、综合自检清单

创建新的 YYC³ HTML 页面或评审既有页面时，按以下清单执行。

### 13.1 必须（MUST）

**工程基线（v2.1 延续）**

- [ ] 复制完整 `:root` CSS 变量定义与 `.light` 浅色主题覆写
- [ ] 实现 `toggleTheme()` + `initTheme()` 主题切换，首帧前执行防闪烁
- [ ] 使用 `--accent-v/c/e/r` 色彩体系，禁止硬编码颜色；使用 `var(--font)` 字体栈
- [ ] `<meta viewport>` 移动端适配；`@media (max-width: 768px)` 移动端断点
- [ ] SVG data URI favicon（渐变背景 + 字母）
- [ ] 所有交互元素有 hover 反馈；动画使用 CSS `transition`/`animation`（非 JS 驱动布局属性）
- [ ] 主题键统一 `yyc3:theme`，业务键统一 `yyc3:{domain}:{key}:v1`
- [ ] 图标按钮补 `aria-label`；不写 `user-scalable=no`
- [ ] 所有数字指标具备「目标值 / 实际值 / 达成率」三要素（数据页）
- [ ] 首屏可交互 ≤ 1.5s、DOM 节点 ≤ 3000（见 §6.13）
- [ ] 功能控件使用统一 SVG 图标注册表，emoji 仅用于内容表达
- [ ] 正文对比度 ≥ 4.5:1，图标与背景 ≥ 3:1

**六维基线（v3.0 新增 · v3.4 补离线）**

- [ ] **动画**：只动 `opacity` / `transform`，并带有 `prefers-reduced-motion` 分支
- [ ] **数据**：先确定图表为解释型还是探索型；渲染器选择匹配数据规模与 a11y 需求
- [ ] **参与**：所有自定义交互控件具备键盘路径和可见焦点；原生元素优先
- [ ] **拖拽**：拖拽功能提供非拖拽替代（按钮 / 两步操作）
- [ ] **空间**：组件内部布局由容器查询驱动，而非全局断点；尺寸由内在内容决定
- [ ] **嵌入**：第三方 / 用户生成内容按「不可信 → iframe sandbox、可信 → Shadow DOM + CSP」分级处理
- [ ] **iframe**：避免同时授予 `allow-scripts` 和 `allow-same-origin`
- [ ] **离线**：离线录入标记 `syncStatus: 'pending'`；静态资源走 SW 缓存、业务数据走 IndexedDB、恢复上传走 Background Sync；冲突按服务端时间戳优先合并

### 13.2 推荐（SHOULD）

- [ ] 侧边栏导航（280px fixed + 搜索 + 分组）
- [ ] 顶栏 sticky + 毛玻璃 (`backdrop-filter: blur`)
- [ ] Hero 区域（渐变背景 + 统计数字）
- [ ] 卡片网格 (`grid-template-columns: repeat(auto-fit, minmax(min(280px, 100%), 1fr))`)
- [ ] 数据驱动渲染（JS 数据数组 → DOM 生成）
- [ ] `localStorage` 状态持久化
- [ ] `::selection` 选区颜色自定义；自定义滚动条样式（`::-webkit-scrollbar`）
- [ ] 在 `YYC3-HTML-HUB.html` 登记入口，并在本页保留「返回枢纽」
- [ ] 引入统一的空态、错误态与更新时间标注
- [ ] 排版使用 `clamp()` 流式字号；全高区块使用 `dvh` 系列单位

### 13.3 可选（MAY）

- [ ] Hash 路由（`#section-id`；枢纽支持 `#/page/{id}`）
- [ ] 进度追踪系统；导入 / 导出功能（JSON / CSV）
- [ ] 实时时钟组件；分享功能（`navigator.share`）
- [ ] 卡片入场动画（`fadeUp`）；脉冲动画装饰
- [ ] 大数据量列表使用虚拟滚动 / Web Worker
- [ ] 图表支持降采样与 P50/P90 分位标注
- [ ] View Transitions 同文档转场（特性检测后启用）

### 13.4 六维红线速查

| 维度 | 红线 |
| ------ | ------ |
| 动画 | ✕ hover / 高频交互动布局属性；✕ 无条件反复入场动画；✓ 必须有 reduced-motion 降级 |
| 数据 | ✕ 柱状图从上往下落；✕ 入场动画重渲染重播；✕ 解释型与探索型错配 |
| 参与 | ✕ `div+@click` 伪控件缺键盘路径；✕ 关键操作只藏在 hover；✕ 制造焦点陷阱 |
| 空间 | ✕ 组件内部写死视口断点；✕ `repeat(auto-fill)` 容器无确定宽度；✕ 全高用 `100vh` |
| 嵌入 | ✕ 认为 Shadow DOM = 沙箱；✕ 用户上传组件不加隔离直接注入；✕ sandbox 权限超最小化 |
| 离线 | ✕ 用 localStorage 存大体量 / 二进制数据；✕ 离线优先覆盖远端更新；✓ 合并以服务端时间戳为仲裁 |

---

## 十四、文件命名与组织

```
YYC3-HTML-文件汇集/
├── YYC3-HTML-HUB.html              ← 多页面衔接枢纽（可自定义添加页面/按钮）
├── YYC3-HTML-设计指导文档.md         ← v2.1 历史版本
├── YYC3-HTML-设计指导文档-综合版-v3.0.md ← 本文档
├── HTML-技术核心项分析指导.html       ← 技术核心与大数据的分析样本
├── YYC3-KNOWLEDGE-BASE.html        ← L2 页面示例（知识库域）
├── YYC3-NVIDIA-DGX-智库/
│   ├── DGX-SPARK-HUB.html          ← 在线版（加载外部数据）
│   └── DGX-SPARK-HUB-OFFLINE.html  ← 离线版（内嵌全量数据）
└── YYC3-经管运维-标规文档/
    └── Mymgmt-经管运维-全景中心.html  ← L2 页面示例（经管运维域）
```

**命名规范**：

- 总枢纽：`YYC3-HTML-HUB.html`（唯一 L0 入口，路径登记集中在 `PAGES[]`）
- 主应用：`{产品名}-HUB.html`
- 离线版：`{产品名}-HUB-OFFLINE.html`
- 数据源：`{产品名}-DATA.js`
- 设计文档：`YYC3-{主题}.html` / `YYC3-{主题}.md`
- 页面标题：`主题 · 域 | YYC³`

---


## 十五、可视化资产优势实证库

> **来源**：2026-12-05 对 `YYC3-HTML-汇总设计/My-经管运维-可视化资产/` 32 个 HTML（30 业务页 + 分类目录 + 2027 总控镜像）逐文件审核提炼，全部优势项均引用存量页面**实际代码**（类名 / 变量 / 函数级），新页面开发按本章「取件即用」，不再重新发明。
> **用法**：按五维取件 → 找到实证页 → 复制对应实现 → 对照第十三章自检。

### 15.1–15.7 正本分布（本章为索引）

> 42 项实证已按维度拆入各层**正本**（二级汲取），本章只保留索引与编号基准，不再保留实现要点表格，避免双份维护。

| 分区 | 项数 | 编号段 | 正本（唯一真源） |
| :-: | :-: | :- | :- |
| 15.1 架构分区 | 7 | 15.1-1 ~ 7 | [24-架构分区优势实证](../YYC3-HTML-设计指导/20-结构层/24-架构分区优势实证.md) |
| 15.2 功能组件 | 10 | 15.2-1 ~ 10 | [24-架构分区优势实证](../YYC3-HTML-设计指导/20-结构层/24-架构分区优势实证.md) |
| 15.3 可视动画 | 7 | 15.3-1 ~ 7 | [33-可视动画优势实证](../YYC3-HTML-设计指导/30-行为层/33-可视动画优势实证.md) |
| 15.4 主题自定义 | 5 | 15.4-1 ~ 5 | [03-主题切换与浅色覆写](../YYC3-HTML-设计指导/10-基础层/14-设计令牌/03-主题切换与浅色覆写.md) |
| 15.5 图表 | 6 | 15.5-1 ~ 6 | [44-图表与数据总线实证](../YYC3-HTML-设计指导/40-数据层/44-图表与数据总线实证.md) |
| 15.6 统一注入层 | 2 件 | — | [05-枢纽验收清单](../YYC3-HTML-设计指导/50-集成层/52-多页枢纽HUB/05-枢纽验收清单.md) |
| 15.7 资产看板与目录可视化 | 7 | 15.7-1 ~ 7 | [24-架构分区优势实证](../YYC3-HTML-设计指导/20-结构层/24-架构分区优势实证.md) |
| — 总索引 | **42 项** | 15.x-N | [97-优势实证速查总索引](../YYC3-HTML-设计指导/90-速查与资产/97-优势实证速查总索引.md) |

**检索路径**：查优势项 → `97-优势实证速查总索引`（四要素：优势 / 实证表现 / 出处页 / 执法件）→ 进正本复制实现 → 按正本 R3 执法件自检 → 源码标注 `<!-- 优势项 15.x-N -->`。

**编号纪律**：编号沿用本章 15.x-N 不重编；正本与索引不一致时以正本为准并当日回写索引。

**形态保真**：取件时类名 / 变量 / 函数名原样保留，改名即视为重新发明。

---

## 附录 A：色彩速查表

```
紫 #8b5cf6  ██████████  accent-v  品牌 · 强调 · 激活态
青 #06b6d4  ██████████  accent-c  链接 · 信息 · 提示
绿 #22c55e  ██████████  accent-e  成功 · 完成 · 简单
橙 #f59e0b  ██████████  accent-o  警告 · 中等
红 #ef4444  ██████████  accent-r  错误 · 高难度 · 删除
粉 #ec4899  ██████████  accent-p  创意 · 多媒体
```

## 附录 B：功能图标速查

| 语义 | key | 语义 | key |
| ------ | ------ | ------ | ------ |
| 搜索 | `search` | 新增 | `plus` |
| 编辑 | `edit` | 删除 | `trash` |
| 预览 | `eye` | 导出 | `download` |
| 导入 | `upload` | 重置 | `refresh` |
| 检查 | `link` | 菜单 | `menu` |
| 关闭 | `close` | 深/浅色 | `moon` / `sun` |
| 进入 | `chevron` | 返回 | `back` |
| 完成 | `check` | 警告 | `alert` |
| 说明 | `info` | 复制 | `copy` |
| 分享 | `share` | 筛选 | `filter` |
| 外链 | `external` | | |

> 统一规格：`viewBox="0 0 24 24"` · `stroke-width="1.75"` · `stroke="currentColor"` · `fill="none"` · `stroke-linecap/linejoin="round"`。

---

## 附录 C：已迁出业务产物（无 id，按路径引用）

30 / 50 / 60 层的四个业务件随「业务资产不入八层」策略迁至同级 `YYC3-HTML-设计规划/`，该目录不设 `id`，故本版从 `related` 移除，改按路径引用：

| 原 id | 现位置 | 说明 |
| ---- | ---- | ---- |
| `behav-play-01` | [多维组合-玩法指导](../YYC3-HTML-设计规划/YYC3-HTML-多维组合-玩法指导.md) | 14 组配方教材，30 行为层落地 |
| `integ-prompts-01` | [项目站点-设计指导](../YYC3-HTML-设计规划/YYC3-HTML-项目站点-设计指导.md) | 双轨规范：设计指导兼标准生成提示词 |
| `integ-prompts-02` | [管理思维-实战宝典提示词](../YYC3-HTML-设计规划/YYC3-HTML-管理思维-实战宝典提示词.md) | 别名入口，权威正文为同目录「逐目录生成提示词」 |
| `qual-enterprise-01` | [企业管理-全维架构-设计指导](../YYC3-HTML-设计规划/YYC3-HTML-企业管理-全维架构-设计指导.md) | 企业管理域落地，60 质量层口径 |

`meta-webspec-01` 不再使用，正文并入 `asset-webspec-01`：[94-WebSpec标准映射](./90-速查与资产/94-WebSpec标准映射.md)。

---

## 变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| ---- | ---- | -------- | ---- |
| v3.4.1 | 2026-12-09 | 元数据修正：`related` 收敛为可解析 id（移除 4 个已迁出业务 id，`meta-webspec-01` 改指 `asset-webspec-01`）· 新增附录 C 登记迁出路径 · 标题版本号对齐 | YYC³ Team |
| v3.4.0 | 2026-12-05 | 补齐第六维「离线」：五维现代基线升级为六维 · 新增 §8.8 链路闭环保障（SW / IndexedDB / Background Sync）· §13 MUST 与红线速查同步六维 | YYC³ Team |
| v3.3.0 | 2026-12-05 | 新增 §15.7 资产看板与目录可视化（7 项，源自 Knowledge-Base 可视化架构 + WebSpec 分类目录）· 实证库收敛为纯可用项 · 实证库 35 → 42 项 | YYC³ Team |
| v3.2.0 | 2026-12-05 | 元数据补全：置顶 10 项 front matter（id/source_of_truth/related 等）· H1 版本头与变更记录对齐 · 入位 10-基础层 | YYC³ Team |
| v3.1.0 | 2026-12-05 | 新增第十五章「可视化资产优势实证库」：32 页逐文件审核提炼 35 项可复用优势（架构 7 / 组件 10 / 动画 7 / 主题 5 / 图表 6） | YYC³ Team |
| v3.0.0 | 2026-12-05 | 融合五维现代基线（动画/数据/参与/空间/嵌入）；新增跨维度降级链与综合自检清单；既有章节编号重组 | YYC³ Team |
| v2.1.0 | 2026-11-27 | 功能组件统一图标模块、扩展设计令牌、主题与品牌定制规范 | YYC³ Team |
| v2.0.0 | — | 大数据 HTML 核心技术、强量化设计高级功能、技术演进路线、HUB 规范 | YYC³ Team |
| v1.0.0 | — | 单文件视觉基线：CSS 变量、暗色主题、卡片、折叠、本地持久化 | YYC³ Team |

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>

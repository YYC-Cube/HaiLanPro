# HaiLan (海蓝) - Figma AI 完整重构提示词 v3.0

> **用途**: 本文档是 Figma Make AI 的单一权威参考（Single Source of Truth），使 AI 能完全理解海蓝项目的架构、类型系统、约束条件、测试策略，并在此基础上进行任何增量开发或重构。

---

## 1. 项目身份与定位

```
项目名称: 海蓝 HaiLan
版本: 1.2.0-beta
仓库: https://github.com/YYC-Cube/hailan-pro-prototype.git
定位: 高端私密健康管理 PWA
核心差异化: 零知识医疗保险库 (Zero-Knowledge Medical Vault)
目标用户: 注重隐私的高净值健康管理人群
语言: 中文 UI + 英文代码注释
日期: 2026-03-01
```

### 1.1 核心能力矩阵

| 能力层 | 技术实现 | 状态 |
|--------|----------|------|
| E2E 加密 | AES-256-GCM + PBKDF2 (310K iterations, Web Crypto API) | 已实现 |
| 零知识证明 | Modified Schnorr Sigma Protocol (P-256 ECDSA, Fiat-Shamir) | 已实现 |
| 本地 AI 分析 | 规则引擎 + NLP 生物标志物提取 (浏览器端) | 已实现 |
| 生物认证 | WebAuthn (FaceID/TouchID/Windows Hello) | 已实现 |
| PWA 离线 | Service Worker + Cache API + localStorage 降级 | 已实现 |
| 隐私伪装 | 计算器/笔记本伪装屏 + 隐私模糊模式 | 已实现 |

---

## 2. 技术栈精确版本锁定

```json
{
  "react": "18.2.0",
  "react-dom": "18.2.0",
  "vite": "6.3.5",
  "tailwindcss": "4.1.12",
  "@tailwindcss/vite": "4.1.12",
  "@vitejs/plugin-react": "4.7.0",
  "@supabase/supabase-js": "^2.93.3",
  "react-router": "^6.30.3",
  "framer-motion": "10.18.0",
  "sonner": "2.0.3",
  "lucide-react": "0.487.0",
  "recharts": "2.15.2",
  "react-hook-form": "7.55.0"
}
```

### 2.1 pnpm 单实例强制

```json
{
  "pnpm": {
    "overrides": {
      "vite": "6.3.5",
      "react": "18.2.0",
      "react-dom": "18.2.0"
    }
  }
}
```

---

## 3. 绝对禁止事项 (Hard Constraints)

> 以下规则经过痛苦的调试验证，违反任何一条都会导致运行时崩溃。

### 3.1 Vite 配置禁区

```
NEVER: vite.config.ts 中添加 optimizeDeps.exclude
  - 原因: 会导致白屏，Vite 的 CJS→ESM interop 会被破坏

NEVER: resolve.alias 中为 react/react-dom 设置显式 CJS 入口路径
  - 错误示例: alias: { "react": "/node_modules/react/cjs/react.production.min.js" }
  - 原因: React 18.2 是 CJS 模块，显式 alias 破坏 Vite 的自动 CJS→ESM 转换
  - 正确方案: 仅使用 resolve.dedupe + pnpm.overrides

NEVER: 导入 @react-three/fiber, three, react-reconciler
  - 原因: react-reconciler@0.27.0 (CJS) 在模块顶层急切访问
    React.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentBatchConfig
    Rollup chunk-splitting 会将此初始化代码提升到主 chunk，导致致命崩溃
  - 替代: /src/app/components/ar/ModelViewer.tsx 已改为纯 Canvas 2D 实现

NEVER: 导入 next-themes
  - 原因: sonner.tsx 已移除此依赖，改用本地 matchMedia 主题检测

NEVER: 导入 snarkjs
  - 原因: 已从 package.json 清除，ZK 证明使用纯 Web Crypto API 的 Sigma 协议
```

### 3.2 当前 vite.config.ts 黄金配置

```typescript
// 此配置已验证稳定运行，不要修改核心结构
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    dedupe: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime", "scheduler"],
    alias: { "@": path.resolve(__dirname, "./src") },
  },
  optimizeDeps: {
    include: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime",
              "scheduler", "@emotion/is-prop-valid", "framer-motion"],
    // NEVER add `exclude` here
  },
  build: {
    rollupOptions: { output: { manualChunks: undefined } },
  },
});
```

### 3.3 Figma Sites / 沙箱环境适配

```
- Service Worker: 在 figma.site / figmaiframepreview / stackblitz / codesandbox 环境下自动跳过注册
- MIME Preflight: 注册前先 HEAD 请求 /sw.js 验证 Content-Type 是否为 JavaScript
- Router: 使用 MemoryRouter (非 BrowserRouter)，兼容 Figma iframe 沙箱 + 隐私不暴露 URL
```

---

## 4. 项目架构全景

### 4.1 目录结构

```
/src
├── app/
│   ├── App.tsx                    # 根组件 (35+ lazy-loaded routes)
│   ├── components/
│   │   ├── ai/                    # AI 助手 (GlobalAIAssistant, EdgeInference, Search)
│   │   ├── ar/                    # AR 展示 (Canvas 2D ModelViewer, SafeModelViewer)
│   │   ├── design-system/         # 设计系统组件 (Badge, BentoGrid, Button, Card, GlassCard, etc.)
│   │   ├── favorite/              # 收藏功能
│   │   ├── health/                # 健康分析组件 (AIHealthAnalysis)
│   │   ├── layout/                # 布局 (Navbar, BottomNav, Footer, MainLayout, Breadcrumbs)
│   │   ├── logistics/             # 物流追踪 (Timeline, Tracker, PrivacyShippingBadge)
│   │   ├── payment/               # 支付流程 (MethodSelector, Processing, Result)
│   │   ├── privacy/               # 隐私伪装 (CamouflageScreen)
│   │   ├── profile/               # 用户中心组件
│   │   ├── pwa/                   # PWA (InstallPrompt, UpdatePrompt, OfflinePushBanner)
│   │   ├── review/                # 评价系统 (RatingStars, ReviewCard, ReviewForm, etc.)
│   │   ├── router/                # 路由辅助
│   │   ├── routing/               # CustomRouter (MemoryRouter adapter)
│   │   ├── search/                # 搜索面板
│   │   ├── ui/                    # shadcn/ui 基础组件 (40+ 组件)
│   │   ├── BrandLogo.tsx
│   │   ├── BrandSplash.tsx
│   │   ├── ErrorBoundary.tsx
│   │   └── PrivacyBlur.tsx
│   ├── context/
│   │   ├── CartContext.tsx         # 购物车状态
│   │   ├── PaymentContext.tsx      # 支付状态
│   │   ├── PrivacyContext.tsx      # 隐私模式状态 (blur, lock, camouflage, biometric)
│   │   └── UserContext.tsx         # 用户档案 + 设置
│   ├── data/
│   │   ├── mockData.ts            # 商品/分类模拟数据
│   │   ├── favoritesData.ts       # 收藏数据
│   │   └── transactionsData.ts    # 交易数据
│   ├── pages/                     # 页面组件 (全部 lazy-loaded)
│   │   ├── admin/                 # 后台管理 (8个页面)
│   │   ├── ai-assistant/          # AI 客服
│   │   ├── ar-viewer/             # AR 体验
│   │   ├── cart/                  # 购物车
│   │   ├── category/              # 分类浏览
│   │   ├── checkout/              # 结账
│   │   ├── community/             # 社区 (含 ZKReportDetailPage)
│   │   ├── demo/                  # 设计系统演示
│   │   ├── home/                  # 首页
│   │   ├── hub/                   # 设备中心 + 健康资产 + ZK医疗保险库
│   │   ├── onboarding/            # 引导流程 (Welcome, PrivacySelection, Registration)
│   │   ├── product/               # 产品详情
│   │   ├── profile/               # 个人中心
│   │   └── quiz/                  # 智能推荐测试
│   ├── services/
│   │   ├── favoriteService.ts
│   │   ├── logisticsService.ts
│   │   ├── paymentService.ts
│   │   ├── reviewService.ts
│   │   └── searchService.ts
│   └── utils/
│       └── safeImport.ts          # 模块安全加载 + WebGL 能力检测
├── config/
│   └── app.config.ts              # 全局配置 (Supabase URL, API keys, feature flags)
├── hooks/
│   └── use-media-query.ts
├── lib/
│   ├── crypto.ts                  # AES-256-GCM 加密库 (Web Crypto API)
│   ├── healthAI.ts                # 本地 AI 健康分析引擎
│   ├── healthRecord.ts            # 健康记录类型 + Cache API 离线缓存
│   ├── registerServiceWorker.ts   # SW 注册 (含环境检测 + MIME preflight)
│   ├── supabase.ts                # Supabase 客户端 (单例模式)
│   ├── utils.ts                   # 通用工具函数
│   ├── webauthn.ts                # WebAuthn 生物认证服务
│   └── zkproof.ts                 # 零知识证明服务 (Sigma Protocol)
├── services/
│   ├── ai.service.ts              # AI 客服 (NAS 后端 + 本地降级)
│   ├── api.client.ts              # 统一 API 客户端
│   └── medicalVault.service.ts    # 医疗保险库 (Supabase + localStorage 双存储)
├── styles/
│   ├── accessibility.css
│   ├── fonts.css
│   ├── index.css
│   ├── motion.css
│   ├── tailwind.css
│   └── theme.css                  # Tailwind v4 @theme 变量 (品牌色系统)
├── tokens/
│   ├── colors.json                # 设计令牌 - 颜色
│   ├── motion.json                # 设计令牌 - 动效
│   ├── spacing.json               # 设计令牌 - 间距
│   └── typography.json            # 设计令牌 - 字体
├── types/
│   └── index.ts                   # 全局类型定义
└── __tests__/
    ├── hailan-audit-tests.ts      # 五高五标五化审核测试 (38+ 用例)
    └── AUDIT_REPORT.ts            # 审核报告
```

### 4.2 路由表 (35+ 页面，全部 React.lazy)

```
/welcome              → WelcomePage (引导)
/privacy              → PrivacySelectionPage (隐私模式选择)
/register             → RegistrationFlow (注册)
/                     → HomePage (首页)
/category             → CategoryPage (分类)
/product/:id          → ProductDetailPage (商品详情)
/cart                 → CartPage (购物车)
/checkout             → CheckoutPage (结账)
/profile              → UserProfilePage (个人信息)
/user-center          → UserCenterPage (用户中心)
/orders               → OrdersPage (订单)
/privacy-control      → PrivacyControlPage (隐私控制)
/preferences          → PreferencesPage (偏好设置)
/help                 → HelpPage (帮助)
/ai-assistant         → AIAssistantPage (AI 客服)
/ar-start             → ARStartPage (AR 入口)
/ar-viewer            → ARViewerPage (AR 查看器)
/quiz-intro           → QuizIntroPage (测试入口)
/quiz-question        → QuizQuestionPage (测试题)
/quiz-result          → QuizResultPage (测试结果)
/community            → CommunityHomePage (社区)
/community/post/:id   → PostDetailPage (帖子详情)
/community/create-post → CreatePostPage (发帖)
/community/qa         → QAPage (问答)
/community/zk-report/:id → ZKReportDetailPage (ZK报告详情) [待注册]
/device-hub           → DeviceHubPage (设备中心)
/scenarios            → ScenarioPage (场景)
/sync-protocol        → MultiDeviceSyncPage (多设备同步)
/health-assets        → HealthAssetsPage (健康资产)
/medical-vault        → ZKMedicalVaultPage (ZK 医疗保险库)
/admin-dashboard      → AdminDashboardPage (管理后台)
/product-management   → ProductManagementPage
/order-management     → OrderManagementPage
/content-moderation   → ContentModerationPage
/data-analytics       → DataAnalyticsPage
/supply-chain         → SupplyChainPage
/distribution         → DistributionPage
/operations           → OperationsPage
/design-system-demo   → DesignSystemDemo (设计系统演示)
```

### 4.3 已知待修复项

```
[BUG] ZKReportDetailPage 组件已存在于 /src/app/pages/community/ZKReportDetailPage.tsx
      但尚未在 App.tsx 路由表中注册。需要添加:
      <Route path="/community/zk-report/:id" element={<Lazy><ZKReportDetailPage /></Lazy>} />
```

---

## 5. 统一类型系统 (Type System)

### 5.1 全局类型 (`/src/types/index.ts`)

```typescript
// --- 枚举 ---
enum PrivacyLevel { STANDARD, STEALTH, DISGUISE }
enum OrderSecurityStatus { NORMAL, ENCRYPTED_ADDR, ANONYMOUS }
enum ProductCategory { CARE, PLAY, INTIMACY, LINGERIE, SMART }
enum ProductStatus { DRAFT, ON_SHELF, OFF_SHELF, AUDITING }

// --- 核心接口 ---
interface Product {
  id: string; name: string; price: string; originalPrice?: string;
  rating: number; reviewCount: number; image: string; tag: string;
  category: ProductCategory; isPrivate: boolean; description?: string;
  features?: string[]; stockStatus: 'in_stock' | 'low_stock' | 'out_of_stock';
  matchScore?: number;
}

interface UserProfile {
  id: string; username: string; avatarUrl?: string;
  preferences: UserPreferences; createdAt: string;
  isMember: boolean; memberLevel: 'standard' | 'plus' | 'pro';
}

interface UserPreferences {
  theme: 'light' | 'dark' | 'system'; privacyMode: boolean;
  biometricEnabled: boolean; autoDeleteHistory: boolean;
  autoDeleteDays: number; privacyLevel: PrivacyLevel;
}

interface Article { id; title; summary; category; categoryLabel; author; readCount; commentCount; imageUrl; publishDate; tags }
interface Message { id; type: MessageType; content; timestamp; status?; suggestions? }
interface WebAuthnDevice { id; name; lastUsed; type }
interface ApiResponse<T> { success; data?; error?; timestamp }
interface EncryptedRecord { id; encrypted_payload; iv; salt; record_type; security_level; created_at }
type SecurityLevel = 'High' | 'Maximum';
type RecordType = 'Lab Result' | 'Clinical Note' | 'Imaging' | 'Prescription' | 'Other';
type DeepPartial<T> = { [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K] };
```

### 5.2 类型不一致问题 (已知，需统一)

```
[TYPE-MISMATCH-1] /src/types/index.ts 中 Product.price 是 string
                  /src/app/data/mockData.ts 中 Product.price 是 number
                  → CartContext.tsx 的 cartTotal 用 item.price * item.quantity (假设 number)
                  → 需要统一为 number 或在运算处加 parseFloat()

[TYPE-MISMATCH-2] /src/types/index.ts 中 UserProfile 与 /src/app/context/UserContext.tsx
                  中的 UserProfile 接口字段不一致:
                  - 全局: id, username, avatarUrl, preferences, createdAt, isMember, memberLevel
                  - Context: name, email, avatar, memberSince, tier
                  → 需要合并为单一接口，Context 版本应引用全局类型

[TYPE-MISMATCH-3] /src/lib/healthRecord.ts 的 HealthRecord 与
                  /src/services/medicalVault.service.ts 的 DecryptedVaultRecord
                  功能重叠但字段略有不同
                  → HealthRecord 应作为轻量元数据类型
                  → DecryptedVaultRecord 应作为完整解密后记录类型
```

### 5.3 加密相关类型 (`/src/lib/crypto.ts`)

```typescript
interface EncryptedPayload {
  ciphertext: string;  // Base64-encoded AES-256-GCM 密文
  iv: string;          // Base64-encoded 96-bit IV
  salt: string;        // Base64-encoded 128-bit PBKDF2 salt
}
```

### 5.4 ZK 证明类型 (`/src/lib/zkproof.ts`)

```typescript
interface ZKProof {
  protocol: 'HaiLan-Sigma-v1' | 'Groth16-BN254';
  curve: string; proofId: string;
  commitment: string; challenge: string; response: string; nullifier: string;
  publicSignals: string[]; verificationKey: string; verified: boolean;
  claim: string; recordHash: string;
  expiresAt: string; generatedAt: string; verificationUrl: string;
}

interface ZKProofGenerationParams {
  recordData: string; claimType: string; claimLabel: string;
  expiresMinutes: number;
  onProgress?: (step: string, progress: number) => void;
}

interface ZKVerificationResult {
  valid: boolean; proofId: string; claim: string;
  expired: boolean; nullifierUsed: boolean; details: string;
}
```

### 5.5 健康 AI 类型 (`/src/lib/healthAI.ts`)

```typescript
interface Biomarker {
  name: string; value: number; unit: string;
  referenceRange: { low: number; high: number };
  status: 'normal' | 'borderline' | 'abnormal'; category: string;
}

interface HealthInsight {
  title: string; description: string;
  severity: 'info' | 'positive' | 'warning' | 'critical';
  confidence: number; relatedBiomarkers: string[];
}

interface HealthAnalysisResult {
  overallScore: number; confidence: number;
  trend: 'improving' | 'stable' | 'declining';
  biomarkers: Biomarker[]; insights: HealthInsight[];
  trendData: TrendPoint[]; riskScores: { category; score; label }[];
  recommendation: string; tags: string[];
  analyzedAt: string; processingTimeMs: number; recordsAnalyzed: number;
}
```

### 5.6 Context 类型

```typescript
// PrivacyContext
type CamouflageMode = 'calculator' | 'notes' | 'none';
interface PrivacyContextType {
  isBlur: boolean; setIsBlur; isLocked: boolean; toggleLock; unlockApp;
  camouflageMode: CamouflageMode; setCamouflageMode;
  unlockCode: string; setUnlockCode;
  biometricEnabled: boolean; setBiometricEnabled;
}

// CartContext
interface CartItem extends Product {
  quantity: number; selectedColor?: string;
  selectedPackaging?: 'standard' | 'stealth' | 'premium';
  addedAccessories?: string[];
}

// PaymentContext
interface CurrentPayment {
  paymentId; orderId; amount; method: PaymentMethod;
  status: PaymentStatus; qrCode?; redirectUrl?; expiresAt; createdAt;
}
```

---

## 6. 核心安全架构

### 6.1 加密流程

```
用户输入密码短语 (Passphrase)
  ↓
PBKDF2-SHA256 (310,000 iterations) + 128-bit random salt
  ↓
派生 AES-256-GCM CryptoKey (不可提取, 仅存内存)
  ↓
加密: plaintext → AES-256-GCM(key, 96-bit IV) → {ciphertext, iv, salt}
解密: {ciphertext, iv, salt} + passphrase → plaintext
```

### 6.2 ZK 证明流程 (Sigma Protocol)

```
Step 1: 生成临时 ECDSA 密钥对 (P-256)
Step 2: 计算承诺 C = SHA-256(record || nonce || claim || timestamp)
Step 3: Fiat-Shamir 挑战 e = SHA-256(C || publicKey || timestamp)
Step 4: Schnorr 响应 s = ECDSA.sign(e, privateKey)
Step 5: Nullifier n = HMAC-SHA-256(commitment, challenge||nonce) [防重放]
Step 6: 提取公开信号 (5个 truncated hex 前缀)
Step 7: 自验证 ECDSA.verify(s, e, publicKey)
Step 8: 序列化输出 ZKProof 对象

关键安全属性:
- 证明不包含任何原始医疗数据
- Nullifier 防止同一证明被重放
- 证明有时间过期机制
- 所有密码学运算在浏览器端完成 (Web Crypto API)
```

### 6.3 数据存储策略

```
双写策略 (Dual-Write):
  1. Supabase (primary) → 加密后的 encrypted_payload + iv + salt
  2. localStorage (fallback) → 同样的加密数据
  
读取优先级:
  1. 尝试 Supabase → 成功则使用
  2. 失败 → 降级到 localStorage
  
Vault 初始化:
  - 首次设置密码时，创建验证哨兵 (sentinel): 加密一个已知明文 "HAILAN_VAULT_OK"
  - 后续解锁时，尝试解密哨兵验证密码正确性
  - 首次初始化时自动播种 4 条演示医疗记录

localStorage 键名规范 (统一 hailan_ 前缀):
  - hailan_cart
  - hailan_user_settings  
  - hailan_vault_records
  - hailan_vault_salt
  - hailan_vault_verify_payload
  - hailan_auth_devices
  - hailan_vault_migration_attempted
```

---

## 7. 设计系统

### 7.1 品牌色系

```css
/* 主色调 */
--color-brand-hailan-blue: #0056b3;      /* 海澜蓝 - 品牌主色 */
--color-brand-deep-night: #002b5c;        /* 深海蓝 - 背景 */
--color-brand-aurora-purple: #6B46C1;     /* 极光紫 - 强调色 */
--color-brand-medical-white: #FFFFFF;     /* 医疗白 */

/* 辅助色 */
--color-brand-coral: #ED8936;             /* 活力珊瑚 */
--color-brand-fresh-green: #38A169;       /* 清新绿 */
--color-brand-soft-pink: #FBB6CE;        /* 柔和粉 */

/* 语义色 */
--color-success: #48BB78;
--color-warning: #ECC94B;
--color-error: #F56565;
--color-info: #0056b3;

/* 中性色: 蓝灰调 12 级灰度 */
--color-neutral-50 ~ --color-neutral-950
```

### 7.2 字体系统

```
Sans:    'Inter', 'PingFang SC', -apple-system, BlinkMacSystemFont, sans-serif
Chinese: 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif
Mono:    'SF Pro Display', 'Roboto Mono', 'Menlo', monospace
```

### 7.3 组件库清单

```
设计系统自定义组件 (/src/app/components/design-system/):
  Badge, BentoGrid, Button, Card, FloatingInput, GlassCard, Input,
  Modal, PanicButton, Skeleton, ChartTooltip

shadcn/ui 组件 (/src/app/components/ui/): 40+ 组件
  accordion, alert-dialog, alert, avatar, badge, breadcrumb, button,
  calendar, card, carousel, chart, checkbox, collapsible, command,
  context-menu, dialog, drawer, dropdown-menu, form, hover-card,
  input-otp, input, label, logo, menubar, navigation-menu, optimized-image,
  pagination, popover, privacy-input, progress, radio-group, rating,
  resizable, scroll-area, select, separator, sheet, sidebar, skeleton,
  slider, sonner, status-indicator, stepper, switch, table, tabs,
  textarea, toggle-group, toggle, tooltip
```

---

## 8. 测试体系 (五高五标五化)

### 8.1 测试架构

测试框架: 零依赖自定义测试运行器 (浏览器端)
运行方式: 控制台执行 `HaiLanAudit.runAll()`
加载时机: 页面加载后 3 秒延迟异步导入 (不阻塞首屏)

### 8.2 测试维度与用例清单 (38+ 用例)

#### 高安全 - 加密模块 (8 用例)

| # | 用例名称 | 验证内容 |
|---|----------|----------|
| 1 | AES-256-GCM 加密解密往返一致性 | encrypt(plaintext) → decrypt() === plaintext |
| 2 | PBKDF2 密钥派生确定性验证 | 相同密码+salt → 相同 CryptoKey (AES-GCM) |
| 3 | 错误密码解密应抛出异常 | 错误密码解密必须 throw |
| 4 | Salt 随机性验证 (无碰撞) | 100 次 generateSalt() 全部唯一 |
| 5 | SHA-256 哈希一致性 | 相同输入→相同哈希, 不同输入→不同哈希, 长度=64 |
| 6 | Base64 编解码往返测试 | ArrayBuffer→Base64→ArrayBuffer 一致 |
| 7 | EncryptedPayload 结构完整性 | ciphertext/iv/salt 均为非空 string |
| 8 | 批量加密解密 (encryptWithKey) | 3条记录批量加解密一致 |

#### 高安全 - ZK 证明 (4 用例)

| # | 用例名称 | 验证内容 |
|---|----------|----------|
| 1 | Sigma 协议证明生成完整性 | protocol/curve/proofId/commitment/challenge/response/nullifier/publicSignals 全部存在且格式正确 |
| 2 | 证明自验证通过 | verifyProof() 返回结构完整 |
| 3 | 进度回调正确触发 | >= 8 个进度步骤, 最终进度 = 100, 单调递增 |
| 4 | 证明 JSON 导出格式验证 | 可解析, 含 protocol/proof_id/commitment/_meta |

#### 高安全 - 健康 AI (3 用例)

| # | 用例名称 | 验证内容 |
|---|----------|----------|
| 1 | AI 生物标志物提取测试 | >= 2 个生物标志物, overallScore 0-100, trend 有效值 |
| 2 | AI 空记录降级处理 | 空输入返回默认分数 75, 趋势 stable |
| 3 | AI 风险评分分类正确性 | 每个分类有 category/score(0-100)/label(优良/正常/需关注/异常) |

#### 高可用 - 服务韧性 (6 用例)

| # | 用例名称 | 验证内容 |
|---|----------|----------|
| 1 | WebAuthn 降级检测 | isSupported() 返回 boolean, 不崩溃 |
| 2 | WebAuthn 设备管理 CRUD | add→verify→revoke 流程完整 |
| 3 | SafeImport 正常模块加载 | 正常 Promise 返回正确值 |
| 4 | SafeImport 错误模块降级 | reject → 返回 fallback |
| 5 | WebGL 能力检测不崩溃 | canLoadThreeJS() 返回 boolean |
| 6 | AppConfig 安全访问 | baseUrl/anonKey/rpName/rpId/version 全部已定义 |

#### 高性能 - 模块优化 (5 用例)

| # | 用例名称 | 验证内容 |
|---|----------|----------|
| 1 | React 单实例验证 | React internals 存在, ReactCurrentBatchConfig 已定义 |
| 2 | framer-motion 模块加载无崩溃 | motion/AnimatePresence 导出存在 |
| 3 | Supabase 单例模式验证 | 两次 import 返回同一实例 |
| 4 | Crypto 模块热路径性能 | 加解密往返 < 5000ms |
| 5 | ZK 证明生成性能 | 生成 < 3000ms |

#### 标准化 - 类型一致 (5 用例)

| # | 用例名称 | 验证内容 |
|---|----------|----------|
| 1 | 全局类型 Product 接口存在 | ProductCategory/ProductStatus/PrivacyLevel/OrderSecurityStatus 枚举存在 |
| 2 | Suggestion 类型可用 | types 模块可导入 |
| 3 | EncryptedPayload 类型一致性 | encrypt() 输出有 ciphertext/iv/salt |
| 4 | ZKProof 类型完整性 | 15 个必需字段全部存在 |
| 5 | DecryptedVaultRecord 类型验证 | MedicalVaultService 的 6 个方法全部存在 |
| 6 | HealthAnalysisResult 字段完整性 | 12 个必需字段全部存在 |

#### 协同化 - 集成测试 (3 用例)

| # | 用例名称 | 验证内容 |
|---|----------|----------|
| 1 | 加密 → ZK 证明 → 验证 全流程 | 证明不泄漏原始数据 |
| 2 | Health AI + Crypto 端到端 | 解密→分析→重加密完整流程 |
| 3 | Privacy Context 隔离验证 | 所有 localStorage 键使用 hailan_ 前缀 |

### 8.3 测试运行器 API

```typescript
// 运行全部测试
HaiLanAudit.runAll(): Promise<void>

// 运行单个测试组
HaiLanAudit.runGroup('高安全-加密'): Promise<TestSuite>

// 可用测试组名:
// '高安全-加密', '高安全-ZK证明', '高安全-健康AI',
// '高可用-服务韧性', '高性能-模块优化', '标准化-类型一致', '协同化-集成测试'

interface TestSuite {
  results: TestResult[];
  passed: number; failed: number; total: number; duration: number;
}
```

---

## 9. Context Provider 嵌套顺序

```tsx
<ErrorBoundary>
  <CustomRouter>        {/* MemoryRouter */}
    <UserProvider>
      <CartProvider>
        <PrivacyProvider>
          <PaymentProvider>
            <AppContent />        {/* 路由 + 全局组件 */}
            <Toaster />
            <InstallPrompt />
            <UpdatePrompt />
          </PaymentProvider>
        </PrivacyProvider>
      </CartProvider>
    </UserProvider>
  </CustomRouter>
</ErrorBoundary>
```

---

## 10. Lazy Loading 模式

```typescript
// 命名导出组件的 lazy 加载辅助函数
const lazyNamed = <T extends Record<string, any>>(
  factory: () => Promise<T>,
  name: keyof T
) =>
  React.lazy(() =>
    factory().then((m) => ({ default: m[name] as React.ComponentType<any> }))
  );

// 每个路由用 <Lazy> 包装实现故障隔离
function Lazy({ children }: { children: React.ReactNode }) {
  return (
    <RouteErrorBoundary>
      <React.Suspense fallback={<PageLoader />}>
        {children}
      </React.Suspense>
    </RouteErrorBoundary>
  );
}
```

---

## 11. 服务降级策略

```
AI 客服:
  1. 尝试 NAS 后端 API (POST /chat/completions)
  2. 失败 → 本地规则引擎 (关键词匹配)

医疗保险库:
  1. 尝试 Supabase 持久化
  2. 失败 → localStorage 降级
  3. 迁移: 自动尝试 Edge Function 建表, 失败则静默降级

API 客户端:
  - AppConfig.api.useRealBackend = false → 直接抛出 MOCK_MODE_ENABLED
  - 上层服务 catch 后使用本地模拟数据

Service Worker:
  - 不支持的环境 → 静默跳过
  - MIME 检测失败 → 静默跳过
  - 注册失败 → 不重试
```

---

## 12. Supabase 集成

```typescript
// 连接信息从 /utils/supabase/info.tsx 读取
const supabaseUrl = `https://${projectId}.supabase.co`;
const supabaseKey = publicAnonKey;

// 单例模式 (防止 HMR 多实例)
// 挂载到 window.__supabaseInstance

// 数据表: medical_records
// 字段: id(UUID), user_id(TEXT), encrypted_payload(TEXT), iv(TEXT),
//        salt(TEXT), record_type(TEXT), security_level(TEXT),
//        created_at(TIMESTAMPTZ), updated_at(TIMESTAMPTZ)
// RLS: 已启用 (demo 模式允许全部操作)
```

---

## 13. 新功能开发指南

### 13.1 添加新页面

```
1. 在 /src/app/pages/<module>/ 创建 PageName.tsx (使用 named export)
2. 在 App.tsx 中添加 lazy import:
   const PageName = lazyNamed(() => import("@/app/pages/<module>/PageName"), "PageName");
3. 在 <Routes> 中添加:
   <Route path="/path" element={<Lazy><PageName /></Lazy>} />
```

### 13.2 添加新服务

```
1. 在 /src/app/services/ 或 /src/services/ 创建 service.ts
2. 实现 Supabase 调用 + localStorage 降级
3. 在对应页面或 Context 中使用
```

### 13.3 添加新设计系统组件

```
1. 在 /src/app/components/design-system/ 创建组件
2. 使用 Tailwind v4 @theme 变量保持品牌一致性
3. 在 /src/app/pages/demo/DesignSystemDemo.tsx 中添加展示
```

### 13.4 扩展测试用例

```
1. 在 /src/__tests__/hailan-audit-tests.ts 的对应测试组中添加方法
2. 或创建新的测试组并注册到 ALL_TEST_GROUPS
3. 使用 assert/assertEqual/assertType/assertDefined 断言工具
```

---

## 14. 已修复的关键历史问题

| 问题 | 根因 | 修复方案 | 验证状态 |
|------|------|----------|----------|
| ReactCurrentBatchConfig 崩溃 | react-reconciler@0.27.0 CJS 顶层急切初始化 | 移除 @react-three/*, 改用 Canvas 2D | 已修复 |
| Failed to fetch dynamically imported module | 死依赖干扰 Vite 预打包 | 清理 6 个死依赖 + 全量 lazy loading | 已修复 |
| SW SecurityError (Figma Sites) | /sw.js 返回 HTML 非 JS | 环境检测 + MIME preflight | 已修复 |
| Multiple GoTrueClient instances | Supabase 客户端多次创建 | window.__supabaseInstance 单例 | 已修复 |
| next-themes 依赖缺失 | sonner 引用 next-themes | 移除依赖, 改用 matchMedia | 已修复 |
| Vite optimizeDeps.exclude 白屏 | exclude 破坏 CJS→ESM interop | 删除 exclude, 改用 include | 已修复 |

---

## 15. 性能指标基线

```
加密往返 (AES-256-GCM): < 5000ms
ZK 证明生成 (Sigma): < 3000ms
页面首次加载: lazy loading + code splitting (auto)
PBKDF2 迭代: 310,000 次 (OWASP 推荐最低值)
Salt: 128-bit (16 bytes)
IV: 96-bit (12 bytes, AES-GCM 推荐)
密钥: 256-bit AES, 不可提取
```

---

## 16. 升级路径 (Phase 2+)

```
ZK 证明: Sigma Protocol → snarkjs Groth16/PLONK (BN254 曲线, 链上验证)
健康 AI: 规则引擎 → TensorFlow.js ONNX 模型 (IndexedDB 缓存)
联邦学习: 本地模型 → 联邦聚合
IoT: 蓝牙设备直连 (Web Bluetooth API)
```

---

## 17. 编码规范

```
- 文件命名: PascalCase 组件, camelCase 服务/工具
- 导出: 页面组件用 named export, 入口 App.tsx 用 default export
- 样式: Tailwind v4 内联类 (不使用 CSS Modules)
- 状态: Context API (不使用 Redux/Zustand)
- 路由: react-router v6 (MemoryRouter)
- 图标: lucide-react
- 动画: framer-motion 10.x
- 图表: recharts
- Toast: sonner
- 表单: react-hook-form (v7.55.0 锁定)
- UI 基础: Radix UI + shadcn/ui
```

---

*本文档由 Figma AI 自动生成，基于对项目代码库的深度分析。最后更新: 2026-03-01*

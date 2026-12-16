/**
 * 海蓝 (HaiLan) - 全局类型定义系统
 * 包含所有核心业务实体、场景分类及状态枚举
 */

// --- 隐私与安全枚举 ---

export enum PrivacyLevel {
  STANDARD = 'STANDARD', // 标准模式
  STEALTH = 'STEALTH',  // 隐身模式
  DISGUISE = 'DISGUISE' // 伪装模式
}

export enum OrderSecurityStatus {
  NORMAL = 'NORMAL',
  ENCRYPTED_ADDR = 'ENCRYPTED_ADDR', // 地址加密
  ANONYMOUS = 'ANONYMOUS' // 匿名购买
}

// --- 商品与分类 ---

export enum ProductCategory {
  CARE = 'CARE',           // 健康护理 / Care Products
  PLAY = 'PLAY',           // 愉悦探索 / Pleasure Toys
  INTIMACY = 'INTIMACY',   // 亲密增进 / Intimacy Enhancers
  LINGERIE = 'LINGERIE',   // 贴身服饰 / Lingerie
  SMART = 'SMART'          // 智能硬件 / Smart Tech
}

export enum ProductStatus {
  DRAFT = 'DRAFT',
  ON_SHELF = 'ON_SHELF',
  OFF_SHELF = 'OFF_SHELF',
  AUDITING = 'AUDITING' // 内容合规审核中
}

export interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewCount: number;
  image: string;
  tag: string;
  category: ProductCategory;
  isPrivate: boolean;
  description?: string;
  features?: string[];
  stockStatus: 'in_stock' | 'low_stock' | 'out_of_stock';
  matchScore?: number; // AI 匹配度
  // 扩展字段：兼容画廊和组件使用
  images?: string[]; // 商品图片数组（用于画廊展示）
  tags?: string[]; // 标签数组
  mainCategory?: string; // 主分类（用于过滤）
  isSmart?: boolean; // 是否智能设备
  material?: string[]; // 材质信息
  isNew?: boolean; // 是否新品
  compatibility?: string[]; // 兼容性信息
  boxContent?: string[]; // 包装内容
  cleaningInstructions?: string; // 清洁说明
  arEnabled?: boolean; // 是否支持AR
}

// --- 用户系统 ---

export interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  privacyMode: boolean;
  biometricEnabled: boolean;
  autoDeleteHistory: boolean;
  autoDeleteDays: number;
  privacyLevel: PrivacyLevel;
}

export interface UserProfile {
  id: string;
  username: string;
  email: string;
  avatarUrl?: string;
  preferences: UserPreferences;
  createdAt: string;
  isMember: boolean;
  memberLevel: 'standard' | 'plus' | 'pro';
  // 兼容 UserContext 的额外字段
  tier?: 'Standard' | 'Gold' | 'Platinum';
  memberSince?: string;
}

// --- 内容与社区 ---

export interface Article {
  id: string;
  title: string;
  summary: string;
  category: 'EXPERT' | 'COMMUNITY' | 'HEALTH' | 'GUIDE';
  categoryLabel: string;
  author: string;
  readCount: string;
  commentCount: string;
  imageUrl: string;
  publishDate: string;
  tags: string[];
}

// --- AI 与对话 ---

export type MessageType = 'user' | 'assistant' | 'system';

export interface Suggestion {
  id: string;
  text: string;
  action: string;
}

export interface AISuggestion {
  type: 'product' | 'health' | 'tutorial' | 'expert';
  title: string;
  description: string;
  action: string;
  data?: Record<string, unknown>;
}

export interface Message {
  id: string;
  type: MessageType;
  content: string;
  timestamp: Date | string;
  status?: 'sending' | 'sent' | 'error';
  suggestions?: Suggestion[];
}

// --- WebAuthn 设备 ---

export interface WebAuthnDevice {
  id: string;
  name: string;
  lastUsed: string;
  type: string;
}

// --- 通用响应 ---

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: ApiError;
  timestamp: string;
}

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

// --- 医疗保险库 ---

export type SecurityLevel = 'High' | 'Maximum';

export type RecordType = 'Lab Result' | 'Clinical Note' | 'Imaging' | 'Prescription' | 'Other';

// --- 加密相关 ---

export interface EncryptedRecord {
  id: string;
  encrypted_payload: string;
  iv: string;
  salt: string;
  record_type: string;
  security_level: string;
  created_at: string;
}

// --- 通用工具类型 ---

/** 令所有属性可选且深层递归 */
export type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K];
};

// NOTE: Custom `Awaited<T>` removed — it shadowed TypeScript 4.5+'s built-in
// `Awaited` utility type, which could cause type-resolution conflicts during
// compilation with libraries that depend on the built-in version.
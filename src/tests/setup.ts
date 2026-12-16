/**
 * Vitest 测试环境配置
 */

// 设置测试环境
import { expect, afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

// 每个测试后自动清理
afterEach(() => {
  cleanup();
});

// 扩展全局类型
declare global {
  var expect: typeof expect;
}

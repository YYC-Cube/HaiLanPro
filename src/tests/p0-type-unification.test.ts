/**
 * 海蓝 (HaiLan) - P0 类型统一测试套件
 * 验证 Product.price 和 UserProfile 类型统一的正确性
 */

import { describe, it, expect } from 'vitest';
import { Product, UserProfile, PrivacyLevel, ProductCategory } from '@/types';

describe('P0 类型统一测试', () => {
  describe('Product 类型验证', () => {
    it('应该接受 number 类型的 price', () => {
      const product: Product = {
        id: 'test-001',
        name: '测试商品',
        price: 299.99,
        rating: 4.8,
        reviewCount: 100,
        image: 'https://example.com/image.jpg',
        tag: '热销',
        category: ProductCategory.CARE,
        isPrivate: false,
        stockStatus: 'in_stock',
      };

      expect(product.price).toBeTypeOf('number');
      expect(product.price).toBe(299.99);
    });

    it('应该接受 number 类型的 originalPrice', () => {
      const product: Product = {
        id: 'test-002',
        name: '折扣商品',
        price: 199.99,
        originalPrice: 299.99,
        rating: 4.5,
        reviewCount: 50,
        image: 'https://example.com/image.jpg',
        tag: '促销',
        category: ProductCategory.PLAY,
        isPrivate: true,
        stockStatus: 'low_stock',
      };

      expect(product.originalPrice).toBeTypeOf('number');
      expect(product.originalPrice).toBe(299.99);
      expect(product.price).toBeLessThan(product.originalPrice);
    });

    it('应该支持价格计算', () => {
      const product: Product = {
        id: 'test-003',
        name: '计算测试商品',
        price: 100,
        rating: 5.0,
        reviewCount: 200,
        image: 'https://example.com/image.jpg',
        tag: '测试',
        category: ProductCategory.SMART,
        isPrivate: false,
        stockStatus: 'in_stock',
      };

      const quantity = 3;
      const total = product.price * quantity;
      
      expect(total).toBe(300);
      expect(product.price.toFixed(2)).toBe('100.00');
    });

    it('应该支持价格排序', () => {
      const products: Product[] = [
        {
          id: 'p1',
          name: '商品A',
          price: 299,
          rating: 4.5,
          reviewCount: 50,
          image: 'https://example.com/a.jpg',
          tag: 'A',
          category: ProductCategory.CARE,
          isPrivate: false,
          stockStatus: 'in_stock',
        },
        {
          id: 'p2',
          name: '商品B',
          price: 199,
          rating: 4.8,
          reviewCount: 100,
          image: 'https://example.com/b.jpg',
          tag: 'B',
          category: ProductCategory.PLAY,
          isPrivate: false,
          stockStatus: 'in_stock',
        },
        {
          id: 'p3',
          name: '商品C',
          price: 399,
          rating: 4.3,
          reviewCount: 30,
          image: 'https://example.com/c.jpg',
          tag: 'C',
          category: ProductCategory.SMART,
          isPrivate: false,
          stockStatus: 'in_stock',
        },
      ];

      const sortedAsc = [...products].sort((a, b) => a.price - b.price);
      expect(sortedAsc[0].price).toBe(199);
      expect(sortedAsc[1].price).toBe(299);
      expect(sortedAsc[2].price).toBe(399);

      const sortedDesc = [...products].sort((a, b) => b.price - a.price);
      expect(sortedDesc[0].price).toBe(399);
      expect(sortedDesc[1].price).toBe(299);
      expect(sortedDesc[2].price).toBe(199);
    });

    it('应该支持价格格式化', () => {
      const product: Product = {
        id: 'test-004',
        name: '格式化测试',
        price: 1299.50,
        rating: 4.9,
        reviewCount: 150,
        image: 'https://example.com/image.jpg',
        tag: '热销',
        category: ProductCategory.SMART,
        isPrivate: false,
        stockStatus: 'in_stock',
      };

      expect(product.price.toFixed(2)).toBe('1299.50');
      expect(product.price.toLocaleString()).toMatch(/1[,\s]?299/); // 支持不同地区格式
    });
  });

  describe('UserProfile 类型验证', () => {
    it('应该包含必需的字段', () => {
      const user: UserProfile = {
        id: 'user-001',
        username: 'test_user',
        email: 'test@example.com',
        preferences: {
          theme: 'dark',
          privacyMode: true,
          biometricEnabled: false,
          autoDeleteHistory: true,
          autoDeleteDays: 30,
          privacyLevel: PrivacyLevel.STEALTH,
        },
        createdAt: '2023-01-01T00:00:00Z',
        isMember: true,
        memberLevel: 'pro',
      };

      expect(user.id).toBe('user-001');
      expect(user.username).toBe('test_user');
      expect(user.email).toBe('test@example.com');
      expect(user.preferences.theme).toBe('dark');
      expect(user.isMember).toBe(true);
      expect(user.memberLevel).toBe('pro');
    });

    it('应该支持可选的兼容字段', () => {
      const user: UserProfile = {
        id: 'user-002',
        username: 'compat_user',
        email: 'compat@example.com',
        avatarUrl: 'https://example.com/avatar.jpg',
        preferences: {
          theme: 'light',
          privacyMode: false,
          biometricEnabled: true,
          autoDeleteHistory: false,
          autoDeleteDays: 90,
          privacyLevel: PrivacyLevel.STANDARD,
        },
        createdAt: '2023-02-01T00:00:00Z',
        isMember: true,
        memberLevel: 'plus',
        tier: 'Gold',
        memberSince: '2023-02-01',
      };

      expect(user.avatarUrl).toBe('https://example.com/avatar.jpg');
      expect(user.tier).toBe('Gold');
      expect(user.memberSince).toBe('2023-02-01');
    });

    it('应该支持不同的会员等级', () => {
      const levels: Array<UserProfile['memberLevel']> = ['standard', 'plus', 'pro'];
      
      levels.forEach(level => {
        const user: UserProfile = {
          id: `user-${level}`,
          username: level,
          email: `${level}@example.com`,
          preferences: {
            theme: 'system',
            privacyMode: false,
            biometricEnabled: false,
            autoDeleteHistory: true,
            autoDeleteDays: 30,
            privacyLevel: PrivacyLevel.STANDARD,
          },
          createdAt: new Date().toISOString(),
          isMember: level !== 'standard',
          memberLevel: level,
        };

        expect(user.memberLevel).toBe(level);
      });
    });

    it('应该支持不同的隐私级别', () => {
      const levels = [PrivacyLevel.STANDARD, PrivacyLevel.STEALTH, PrivacyLevel.DISGUISE];
      
      levels.forEach(privacyLevel => {
        const user: UserProfile = {
          id: `user-privacy-${privacyLevel}`,
          username: 'privacy_test',
          email: 'privacy@example.com',
          preferences: {
            theme: 'system',
            privacyMode: privacyLevel !== PrivacyLevel.STANDARD,
            biometricEnabled: true,
            autoDeleteHistory: true,
            autoDeleteDays: 30,
            privacyLevel,
          },
          createdAt: new Date().toISOString(),
          isMember: true,
          memberLevel: 'pro',
        };

        expect(user.preferences.privacyLevel).toBe(privacyLevel);
      });
    });
  });

  describe('跨类型集成测试', () => {
    it('应该支持用户收藏商品的场景', () => {
      const user: UserProfile = {
        id: 'user-favorite-001',
        username: 'favorite_user',
        email: 'favorite@example.com',
        preferences: {
          theme: 'dark',
          privacyMode: true,
          biometricEnabled: true,
          autoDeleteHistory: false,
          autoDeleteDays: 60,
          privacyLevel: PrivacyLevel.STEALTH,
        },
        createdAt: '2023-03-01T00:00:00Z',
        isMember: true,
        memberLevel: 'plus',
      };

      const product: Product = {
        id: 'fav-product-001',
        name: '收藏测试商品',
        price: 599.99,
        rating: 4.9,
        reviewCount: 250,
        image: 'https://example.com/product.jpg',
        tag: '精选',
        category: ProductCategory.SMART,
        isPrivate: true,
        stockStatus: 'in_stock',
      };

      // 模拟收藏操作
      const favorite = {
        userId: user.id,
        productId: product.id,
        addedAt: new Date().toISOString(),
      };

      expect(favorite.userId).toBe(user.id);
      expect(favorite.productId).toBe(product.id);
      expect(product.price).toBeTypeOf('number');
    });

    it('应该支持购物车价格计算', () => {
      const cartItems = [
        {
          product: {
            id: 'cart-001',
            name: '商品1',
            price: 299,
            rating: 4.5,
            reviewCount: 50,
            image: 'https://example.com/1.jpg',
            tag: '热销',
            category: ProductCategory.CARE,
            isPrivate: false,
            stockStatus: 'in_stock' as const,
          },
          quantity: 2,
        },
        {
          product: {
            id: 'cart-002',
            name: '商品2',
            price: 199.50,
            rating: 4.8,
            reviewCount: 100,
            image: 'https://example.com/2.jpg',
            tag: '新品',
            category: ProductCategory.PLAY,
            isPrivate: false,
            stockStatus: 'in_stock' as const,
          },
          quantity: 1,
        },
      ];

      const total = cartItems.reduce((sum, item) => {
        return sum + (item.product.price * item.quantity);
      }, 0);

      expect(total).toBe(797.50); // 299 * 2 + 199.50 * 1 = 797.50
      expect(total.toFixed(2)).toBe('797.50');
    });
  });

  describe('边界条件测试', () => {
    it('应该处理极小价格', () => {
      const product: Product = {
        id: 'edge-001',
        name: '低价商品',
        price: 0.01,
        rating: 4.0,
        reviewCount: 10,
        image: 'https://example.com/image.jpg',
        tag: '特惠',
        category: ProductCategory.CARE,
        isPrivate: false,
        stockStatus: 'in_stock',
      };

      expect(product.price).toBe(0.01);
      expect(product.price.toFixed(2)).toBe('0.01');
    });

    it('应该处理高价商品', () => {
      const product: Product = {
        id: 'edge-002',
        name: '奢华商品',
        price: 99999.99,
        rating: 5.0,
        reviewCount: 5,
        image: 'https://example.com/image.jpg',
        tag: '限量',
        category: ProductCategory.SMART,
        isPrivate: true,
        stockStatus: 'low_stock',
      };

      expect(product.price).toBe(99999.99);
      expect(product.price.toFixed(2)).toBe('99999.99');
    });

    it('应该处理整数价格', () => {
      const product: Product = {
        id: 'edge-003',
        name: '整数价格商品',
        price: 500,
        rating: 4.5,
        reviewCount: 75,
        image: 'https://example.com/image.jpg',
        tag: '标准',
        category: ProductCategory.PLAY,
        isPrivate: false,
        stockStatus: 'in_stock',
      };

      expect(product.price).toBe(500);
      expect(product.price.toFixed(2)).toBe('500.00');
      expect(Number.isInteger(product.price)).toBe(true);
    });

    it('应该处理浮点精度', () => {
      const product: Product = {
        id: 'edge-004',
        name: '精度测试商品',
        price: 19.99,
        rating: 4.7,
        reviewCount: 120,
        image: 'https://example.com/image.jpg',
        tag: '精确',
        category: ProductCategory.CARE,
        isPrivate: false,
        stockStatus: 'in_stock',
      };

      const quantity = 3;
      const total = product.price * quantity;
      
      // 浮点运算精度问题：19.99 * 3 = 59.97
      expect(total).toBeCloseTo(59.97, 2);
      expect(total.toFixed(2)).toBe('59.97');
    });
  });
});

/**
 * P1 阶段：favoritesData 规范化 - 单元测试
 * 测试收藏数据符合全局 Product 类型定义
 */

import { describe, it, expect } from 'vitest';
import { MOCK_FAVORITES, isFavorited, toggleFavorite } from '../favoritesData';
import { ProductCategory } from '../../../types';

describe('P1: favoritesData 规范化测试', () => {
  describe('MOCK_FAVORITES 数据完整性', () => {
    it('应该包含至少 3 个收藏项', () => {
      expect(MOCK_FAVORITES).toBeDefined();
      expect(MOCK_FAVORITES.length).toBeGreaterThanOrEqual(3);
    });

    it('每个收藏项应该包含必需字段', () => {
      MOCK_FAVORITES.forEach((fav) => {
        expect(fav.id).toBeDefined();
        expect(typeof fav.id).toBe('string');
        
        expect(fav.product).toBeDefined();
        expect(typeof fav.product).toBe('object');
        
        expect(fav.addedAt).toBeDefined();
        expect(typeof fav.addedAt).toBe('string');
        expect(fav.addedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      });
    });

    it('收藏项中的 Product 应该符合全局类型定义', () => {
      MOCK_FAVORITES.forEach((fav) => {
        const product = fav.product;
        
        // 核心字段
        expect(product.id).toBeDefined();
        expect(typeof product.id).toBe('string');
        
        expect(product.name).toBeDefined();
        expect(typeof product.name).toBe('string');
        
        expect(product.price).toBeDefined();
        expect(typeof product.price).toBe('number');
        expect(product.price).toBeGreaterThan(0);
        
        expect(product.rating).toBeDefined();
        expect(typeof product.rating).toBe('number');
        expect(product.rating).toBeGreaterThanOrEqual(0);
        expect(product.rating).toBeLessThanOrEqual(5);
        
        expect(product.reviewCount).toBeDefined();
        expect(typeof product.reviewCount).toBe('number');
        
        expect(product.image).toBeDefined();
        expect(typeof product.image).toBe('string');
        expect(product.image).toMatch(/^https?:\/\//);
        
        expect(product.tag).toBeDefined();
        expect(typeof product.tag).toBe('string');
        
        expect(product.category).toBeDefined();
        expect(Object.values(ProductCategory)).toContain(product.category);
        
        expect(product.isPrivate).toBeDefined();
        expect(typeof product.isPrivate).toBe('boolean');
        
        expect(product.stockStatus).toBeDefined();
        expect(['in_stock', 'low_stock', 'out_of_stock']).toContain(product.stockStatus);
      });
    });

    it('所有收藏商品应该标记为私密', () => {
      MOCK_FAVORITES.forEach((fav) => {
        expect(fav.product.isPrivate).toBe(true);
      });
    });

    it('所有收藏商品应该有库存状态', () => {
      MOCK_FAVORITES.forEach((fav) => {
        expect(fav.product.stockStatus).toBeDefined();
        expect(['in_stock', 'low_stock', 'out_of_stock']).toContain(fav.product.stockStatus);
      });
    });

    it('image 应该与 images[0] 一致', () => {
      MOCK_FAVORITES.forEach((fav) => {
        if (fav.product.images && fav.product.images.length > 0) {
          expect(fav.product.image).toBe(fav.product.images[0]);
        }
      });
    });

    it('tag 应该包含在 tags 数组中', () => {
      MOCK_FAVORITES.forEach((fav) => {
        if (fav.product.tags && fav.product.tags.length > 0) {
          expect(fav.product.tags).toContain(fav.product.tag);
        }
      });
    });

    it('所有收藏 ID 应该唯一', () => {
      const ids = MOCK_FAVORITES.map(f => f.id);
      const uniqueIds = new Set(ids);
      expect(uniqueIds.size).toBe(ids.length);
    });

    it('所有商品 ID 应该唯一', () => {
      const productIds = MOCK_FAVORITES.map(f => f.product.id);
      const uniqueIds = new Set(productIds);
      expect(uniqueIds.size).toBe(productIds.length);
    });

    it('matchScore 应该在合理范围内', () => {
      MOCK_FAVORITES.forEach((fav) => {
        if (fav.product.matchScore !== undefined) {
          expect(fav.product.matchScore).toBeGreaterThanOrEqual(0);
          expect(fav.product.matchScore).toBeLessThanOrEqual(100);
        }
      });
    });
  });

  describe('工具函数：isFavorited', () => {
    it('应该正确识别已收藏的商品', () => {
      const firstProductId = MOCK_FAVORITES[0].product.id;
      expect(isFavorited(firstProductId, MOCK_FAVORITES)).toBe(true);
    });

    it('应该正确识别未收藏的商品', () => {
      expect(isFavorited('non-existent-id', MOCK_FAVORITES)).toBe(false);
    });

    it('空收藏列表应该返回 false', () => {
      expect(isFavorited('any-id', [])).toBe(false);
    });
  });

  describe('工具函数：toggleFavorite', () => {
    it('应该能添加新收藏', () => {
      const newProduct = {
        id: 'test-001',
        name: 'Test Product',
        description: 'Test description',
        price: 999,
        rating: 4.5,
        reviewCount: 100,
        image: 'https://example.com/image.jpg',
        images: ['https://example.com/image.jpg'],
        category: ProductCategory.CARE,
        mainCategory: 'CARE',
        tag: '测试',
        tags: ['测试'],
        isPrivate: true,
        stockStatus: 'in_stock' as const,
        features: ['Test Feature'],
        matchScore: 90,
      };

      const result = toggleFavorite('test-001', newProduct, []);
      
      expect(result.length).toBe(1);
      expect(result[0].product.id).toBe('test-001');
      expect(result[0].product).toEqual(newProduct);
    });

    it('应该能移除已收藏商品', () => {
      const productId = MOCK_FAVORITES[0].product.id;
      const result = toggleFavorite(productId, MOCK_FAVORITES[0].product, MOCK_FAVORITES);
      
      expect(result.length).toBe(MOCK_FAVORITES.length - 1);
      expect(isFavorited(productId, result)).toBe(false);
    });

    it('添加收藏时应该生成有效的收藏 ID', () => {
      const newProduct = {
        id: 'test-002',
        name: 'Test Product 2',
        description: 'Test description 2',
        price: 899,
        rating: 4.3,
        reviewCount: 50,
        image: 'https://example.com/image2.jpg',
        category: ProductCategory.SMART,
        mainCategory: 'SMART',
        tag: '测试',
        isPrivate: true,
        stockStatus: 'in_stock' as const,
      };

      const result = toggleFavorite('test-002', newProduct, []);
      
      expect(result[0].id).toBeDefined();
      expect(result[0].id).toMatch(/^fav-\d+$/);
    });

    it('添加收藏时应该生成当前日期', () => {
      const newProduct = {
        id: 'test-003',
        name: 'Test Product 3',
        description: 'Test description 3',
        price: 799,
        rating: 4.2,
        reviewCount: 30,
        image: 'https://example.com/image3.jpg',
        category: ProductCategory.PLAY,
        mainCategory: 'PLAY',
        tag: '测试',
        isPrivate: true,
        stockStatus: 'in_stock' as const,
      };

      const result = toggleFavorite('test-003', newProduct, []);
      
      expect(result[0].addedAt).toBeDefined();
      expect(result[0].addedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });
  });

  describe('数据类型一致性', () => {
    it('所有 ProductCategory 应该是有效枚举值', () => {
      MOCK_FAVORITES.forEach((fav) => {
        expect(Object.values(ProductCategory)).toContain(fav.product.category);
      });
    });

    it('mainCategory 应该与 category 枚举对应', () => {
      const categoryMapping = {
        [ProductCategory.CARE]: 'CARE',
        [ProductCategory.PLAY]: 'PLAY',
        [ProductCategory.SMART]: 'SMART',
        [ProductCategory.INTIMACY]: 'PLAY', // INTIMACY 属于 PLAY 主分类
        [ProductCategory.LINGERIE]: 'PLAY', // LINGERIE 属于 PLAY 主分类
      };

      MOCK_FAVORITES.forEach((fav) => {
        if (fav.product.mainCategory) {
          const expectedMain = categoryMapping[fav.product.category];
          expect(fav.product.mainCategory).toBe(expectedMain);
        }
      });
    });
  });
});

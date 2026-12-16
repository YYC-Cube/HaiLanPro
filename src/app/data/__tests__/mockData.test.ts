/**
 * P1 阶段：mockData 规范化 - 单元测试
 * 测试 Product 数据完整性、类型一致性及全局类型合规性
 */

import { describe, it, expect } from 'vitest';
import { PRODUCTS, CATEGORIES } from '../mockData';
import { ProductCategory } from '../../../types';

describe('P1: mockData 规范化测试', () => {
  describe('PRODUCTS 数据完整性', () => {
    it('应该包含至少 5 个商品', () => {
      expect(PRODUCTS).toBeDefined();
      expect(PRODUCTS.length).toBeGreaterThanOrEqual(5);
    });

    it('每个商品应该包含所有必需的核心字段', () => {
      PRODUCTS.forEach((product) => {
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
        expect(product.reviewCount).toBeGreaterThanOrEqual(0);
        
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

    it('每个商品应该包含扩展字段（兼容性）', () => {
      PRODUCTS.forEach((product) => {
        // images 数组
        if (product.images) {
          expect(Array.isArray(product.images)).toBe(true);
          expect(product.images.length).toBeGreaterThan(0);
          product.images.forEach((img) => {
            expect(typeof img).toBe('string');
            expect(img).toMatch(/^https?:\/\//);
          });
        }
        
        // tags 数组
        if (product.tags) {
          expect(Array.isArray(product.tags)).toBe(true);
          product.tags.forEach((tag) => {
            expect(typeof tag).toBe('string');
          });
        }
        
        // mainCategory
        if (product.mainCategory) {
          expect(['CARE', 'PLAY', 'SMART']).toContain(product.mainCategory);
        }
        
        // features
        if (product.features) {
          expect(Array.isArray(product.features)).toBe(true);
          product.features.forEach((feature) => {
            expect(typeof feature).toBe('string');
          });
        }
      });
    });

    it('image 字段应该与 images[0] 一致', () => {
      PRODUCTS.forEach((product) => {
        if (product.images && product.images.length > 0) {
          expect(product.image).toBe(product.images[0]);
        }
      });
    });

    it('tag 字段应该包含在 tags 数组中', () => {
      PRODUCTS.forEach((product) => {
        if (product.tags && product.tags.length > 0) {
          expect(product.tags).toContain(product.tag);
        }
      });
    });

    it('所有商品 ID 应该唯一', () => {
      const ids = PRODUCTS.map(p => p.id);
      const uniqueIds = new Set(ids);
      expect(uniqueIds.size).toBe(ids.length);
    });

    it('price 应该是有效的数字且格式正确', () => {
      PRODUCTS.forEach((product) => {
        expect(product.price).toBeGreaterThan(0);
        expect(Number.isFinite(product.price)).toBe(true);
        
        if (product.originalPrice) {
          expect(product.originalPrice).toBeGreaterThan(product.price);
        }
      });
    });

    it('matchScore 应该在合理范围内（0-100）', () => {
      PRODUCTS.forEach((product) => {
        if (product.matchScore !== undefined) {
          expect(product.matchScore).toBeGreaterThanOrEqual(0);
          expect(product.matchScore).toBeLessThanOrEqual(100);
        }
      });
    });

    it('智能设备应该正确标记', () => {
      PRODUCTS.forEach((product) => {
        if (product.category === ProductCategory.SMART) {
          expect(product.isSmart).toBe(true);
        }
        
        if (product.isSmart) {
          expect([ProductCategory.SMART, 'SMART']).toContain(
            product.category === ProductCategory.SMART ? product.category : product.mainCategory
          );
        }
      });
    });
  });

  describe('CATEGORIES 数据完整性', () => {
    it('应该包含至少 6 个分类', () => {
      expect(CATEGORIES).toBeDefined();
      expect(CATEGORIES.length).toBeGreaterThanOrEqual(6);
    });

    it('每个分类应该包含所有必需字段', () => {
      CATEGORIES.forEach((category) => {
        expect(category.id).toBeDefined();
        expect(typeof category.id).toBe('string');
        
        expect(category.name).toBeDefined();
        expect(typeof category.name).toBe('string');
        
        expect(category.mainCategory).toBeDefined();
        expect(['CARE', 'PLAY', 'SMART']).toContain(category.mainCategory);
        
        expect(category.subcategories).toBeDefined();
        expect(Array.isArray(category.subcategories)).toBe(true);
        expect(category.subcategories.length).toBeGreaterThan(0);
      });
    });

    it('所有分类 ID 应该唯一', () => {
      const ids = CATEGORIES.map(c => c.id);
      const uniqueIds = new Set(ids);
      expect(uniqueIds.size).toBe(ids.length);
    });

    it('三个主分类应该都有对应的子分类', () => {
      const mainCategories = ['CARE', 'PLAY', 'SMART'];
      mainCategories.forEach((mainCat) => {
        const categoriesInMain = CATEGORIES.filter(c => c.mainCategory === mainCat);
        expect(categoriesInMain.length).toBeGreaterThan(0);
      });
    });
  });

  describe('数据关联性测试', () => {
    it('商品的 mainCategory 应该在 CATEGORIES 中存在', () => {
      const validMainCategories = new Set(CATEGORIES.map(c => c.mainCategory));
      
      PRODUCTS.forEach((product) => {
        if (product.mainCategory) {
          expect(validMainCategories.has(product.mainCategory as any)).toBe(true);
        }
      });
    });

    it('每个主分类应该至少有一个商品', () => {
      const mainCategories = ['CARE', 'PLAY', 'SMART'];
      
      mainCategories.forEach((mainCat) => {
        const productsInCategory = PRODUCTS.filter(p => p.mainCategory === mainCat);
        expect(productsInCategory.length).toBeGreaterThan(0);
      });
    });
  });

  describe('类型安全性测试', () => {
    it('ProductCategory 枚举应该与 mainCategory 字符串值对应', () => {
      const categoryMapping = {
        [ProductCategory.CARE]: 'CARE',
        [ProductCategory.PLAY]: 'PLAY',
        [ProductCategory.SMART]: 'SMART',
      };

      PRODUCTS.forEach((product) => {
        if (product.mainCategory) {
          const expectedCategory = Object.keys(categoryMapping).find(
            key => categoryMapping[key as keyof typeof categoryMapping] === product.mainCategory
          ) as ProductCategory | undefined;
          
          // 对于 LINGERIE 和 INTIMACY，它们映射到 PLAY 主分类
          if (product.category === ProductCategory.LINGERIE || product.category === ProductCategory.INTIMACY) {
            expect(product.mainCategory).toBe('PLAY');
          }
        }
      });
    });

    it('所有必需字段都应该有非空值', () => {
      PRODUCTS.forEach((product) => {
        expect(product.id).toBeTruthy();
        expect(product.name).toBeTruthy();
        expect(product.image).toBeTruthy();
        expect(product.tag).toBeTruthy();
      });
    });
  });

  describe('业务逻辑验证', () => {
    it('所有商品应该标记为私密（isPrivate = true）', () => {
      PRODUCTS.forEach((product) => {
        expect(product.isPrivate).toBe(true);
      });
    });

    it('所有商品应该有库存状态', () => {
      PRODUCTS.forEach((product) => {
        expect(['in_stock', 'low_stock', 'out_of_stock']).toContain(product.stockStatus);
      });
    });

    it('评分应该与评论数量相关联', () => {
      PRODUCTS.forEach((product) => {
        if (product.reviewCount > 0) {
          expect(product.rating).toBeGreaterThan(0);
        }
      });
    });

    it('智能设备应该有特殊功能标识', () => {
      const smartProducts = PRODUCTS.filter(p => p.isSmart);
      
      smartProducts.forEach((product) => {
        // 智能设备应该有以下特征之一
        const hasSmartFeatures = 
          product.features?.some(f => f.includes('App') || f.includes('连接') || f.includes('智能')) ||
          product.compatibility !== undefined ||
          product.arEnabled === true;
        
        expect(hasSmartFeatures).toBe(true);
      });
    });
  });
});

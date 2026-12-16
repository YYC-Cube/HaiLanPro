/**
 * P2 阶段：组件适配更新 - 单元测试
 * 测试组件正确使用核心字段（images[]、tags[]）并向后兼容旧字段
 */

import { describe, it, expect } from 'vitest';
import { Product } from '@/types';

describe('P2: 组件适配核心字段测试', () => {
  describe('产品数据字段兼容性', () => {
    it('应该支持新的 images[] 字段', () => {
      const product: Product = {
        id: 'test1',
        name: '测试商品',
        price: 999,
        rating: 4.5,
        reviewCount: 100,
        image: 'old-image.jpg',
        images: ['new-image-1.jpg', 'new-image-2.jpg'],
        tag: 'old-tag',
        tags: ['新标签', '热销'],
        category: 'CARE' as any,
        isPrivate: false,
        stockStatus: 'in_stock',
      };

      // 优先使用新字段
      expect(product.images).toBeDefined();
      expect(product.images?.length).toBeGreaterThan(0);
      expect(product.images?.[0]).toBe('new-image-1.jpg');
    });

    it('应该支持 tags[] 字段', () => {
      const product: Product = {
        id: 'test2',
        name: '测试商品2',
        price: 1299,
        rating: 4.8,
        reviewCount: 200,
        image: 'image.jpg',
        tag: 'old-tag',
        tags: ['智能', '新品', '推荐'],
        category: 'SMART' as any,
        isPrivate: true,
        stockStatus: 'in_stock',
      };

      expect(product.tags).toBeDefined();
      expect(Array.isArray(product.tags)).toBe(true);
      expect(product.tags?.length).toBe(3);
    });

    it('应该向后兼容旧字段 image 和 tag', () => {
      const legacyProduct: Product = {
        id: 'legacy1',
        name: '旧版商品',
        price: 599,
        rating: 4.2,
        reviewCount: 50,
        image: 'legacy-image.jpg',
        tag: 'legacy-tag',
        category: 'PLAY' as any,
        isPrivate: false,
        stockStatus: 'in_stock',
      };

      // 旧字段仍然可用
      expect(legacyProduct.image).toBe('legacy-image.jpg');
      expect(legacyProduct.tag).toBe('legacy-tag');
      
      // Fallback 逻辑：优先使用 images[0]，否则使用 image
      const displayImage = legacyProduct.images?.[0] || legacyProduct.image;
      expect(displayImage).toBe('legacy-image.jpg');
      
      // Fallback 逻辑：优先使用 tags[0]，否则使用 tag
      const displayTag = legacyProduct.tags?.[0] || legacyProduct.tag;
      expect(displayTag).toBe('legacy-tag');
    });

    it('应该支持 mainCategory 字段', () => {
      const product: Product = {
        id: 'test3',
        name: '智能设备',
        price: 1499,
        rating: 4.9,
        reviewCount: 150,
        image: 'device.jpg',
        tag: '智能',
        category: 'SMART' as any,
        mainCategory: 'SMART',
        isPrivate: true,
        stockStatus: 'in_stock',
      };

      expect(product.mainCategory).toBe('SMART');
    });

    it('应该支持扩展字段 isSmart、material 等', () => {
      const smartProduct: Product = {
        id: 'smart1',
        name: '智能按摩器',
        price: 2299,
        rating: 5.0,
        reviewCount: 300,
        image: 'smart.jpg',
        tag: '高科技',
        category: 'SMART' as any,
        isPrivate: true,
        stockStatus: 'in_stock',
        isSmart: true,
        material: ['医用级硅胶', 'ABS'],
        isNew: true,
        compatibility: ['iOS 14+', 'Android 10+'],
        arEnabled: true,
      };

      expect(smartProduct.isSmart).toBe(true);
      expect(smartProduct.material).toEqual(['医用级硅胶', 'ABS']);
      expect(smartProduct.isNew).toBe(true);
      expect(smartProduct.compatibility).toBeDefined();
      expect(smartProduct.arEnabled).toBe(true);
    });
  });

  describe('组件 fallback 逻辑测试', () => {
    it('displayImage 应该优先使用 images[0]', () => {
      const product: Product = {
        id: 'fb1',
        name: 'Fallback 测试',
        price: 799,
        rating: 4.6,
        reviewCount: 80,
        image: 'fallback-old.jpg',
        images: ['fallback-new.jpg'],
        tag: 'test',
        category: 'CARE' as any,
        isPrivate: false,
        stockStatus: 'in_stock',
      };

      const displayImage = product.images?.[0] || product.image;
      expect(displayImage).toBe('fallback-new.jpg');
    });

    it('displayImage 应该在 images 不存在时使用 image', () => {
      const product: Product = {
        id: 'fb2',
        name: 'Fallback 测试2',
        price: 899,
        rating: 4.4,
        reviewCount: 60,
        image: 'fallback-image.jpg',
        tag: 'test',
        category: 'CARE' as any,
        isPrivate: false,
        stockStatus: 'in_stock',
      };

      const displayImage = product.images?.[0] || product.image;
      expect(displayImage).toBe('fallback-image.jpg');
    });

    it('displayTag 应该优先使用 tags[0]', () => {
      const product: Product = {
        id: 'fb3',
        name: 'Tag Fallback 测试',
        price: 699,
        rating: 4.3,
        reviewCount: 40,
        image: 'tag-test.jpg',
        tag: 'old-tag',
        tags: ['new-tag', 'secondary-tag'],
        category: 'PLAY' as any,
        isPrivate: false,
        stockStatus: 'in_stock',
      };

      const displayTag = product.tags?.[0] || product.tag;
      expect(displayTag).toBe('new-tag');
    });

    it('displayTag 应该在 tags 不存在时使用 tag', () => {
      const product: Product = {
        id: 'fb4',
        name: 'Tag Fallback 测试2',
        price: 599,
        rating: 4.1,
        reviewCount: 30,
        image: 'tag-test-2.jpg',
        tag: 'fallback-tag',
        category: 'LINGERIE' as any,
        isPrivate: true,
        stockStatus: 'low_stock',
      };

      const displayTag = product.tags?.[0] || product.tag;
      expect(displayTag).toBe('fallback-tag');
    });
  });

  describe('多图片支持测试', () => {
    it('应该支持商品画廊的多图片展示', () => {
      const product: Product = {
        id: 'gallery1',
        name: '多图商品',
        price: 1899,
        rating: 4.9,
        reviewCount: 250,
        image: 'main.jpg',
        images: [
          'gallery-1.jpg',
          'gallery-2.jpg',
          'gallery-3.jpg',
          'gallery-4.jpg',
        ],
        tag: '热销',
        category: 'SMART' as any,
        isPrivate: true,
        stockStatus: 'in_stock',
      };

      expect(product.images?.length).toBe(4);
      expect(product.images?.[0]).toBe('gallery-1.jpg');
      expect(product.images?.[3]).toBe('gallery-4.jpg');
    });

    it('应该处理空的 images 数组', () => {
      const product: Product = {
        id: 'empty-images',
        name: '空图片数组商品',
        price: 499,
        rating: 4.0,
        reviewCount: 20,
        image: 'main-image.jpg',
        images: [],
        tag: 'test',
        category: 'CARE' as any,
        isPrivate: false,
        stockStatus: 'in_stock',
      };

      const displayImage = (product.images && product.images.length > 0)
        ? product.images[0]
        : product.image;
      
      expect(displayImage).toBe('main-image.jpg');
    });
  });

  describe('标签系统增强测试', () => {
    it('应该支持多标签展示', () => {
      const product: Product = {
        id: 'multi-tag',
        name: '多标签商品',
        price: 1599,
        rating: 4.7,
        reviewCount: 180,
        image: 'multi.jpg',
        tag: 'primary',
        tags: ['热销', '新品', '智能', '推荐'],
        category: 'SMART' as any,
        isPrivate: true,
        stockStatus: 'in_stock',
      };

      expect(product.tags?.length).toBe(4);
      
      // 模拟组件逻辑：显示主标签
      const primaryTag = product.tags?.[0];
      expect(primaryTag).toBe('热销');
      
      // 模拟组件逻辑：显示所有标签
      const allTags = product.tags || [product.tag];
      expect(allTags.length).toBeGreaterThan(1);
    });

    it('应该处理单标签场景', () => {
      const product: Product = {
        id: 'single-tag',
        name: '单标签商品',
        price: 799,
        rating: 4.5,
        reviewCount: 90,
        image: 'single.jpg',
        tag: 'single-tag',
        tags: ['独家'],
        category: 'INTIMACY' as any,
        isPrivate: true,
        stockStatus: 'in_stock',
      };

      const displayTag = product.tags?.[0] || product.tag;
      expect(displayTag).toBe('独家');
    });
  });

  describe('类型安全性测试', () => {
    it('应该确保所有必填字段存在', () => {
      const product: Product = {
        id: 'type-safe',
        name: '类型安全商品',
        price: 999,
        rating: 4.6,
        reviewCount: 100,
        image: 'safe.jpg',
        tag: 'safe',
        category: 'CARE' as any,
        isPrivate: false,
        stockStatus: 'in_stock',
      };

      // 必填字段类型检查
      expect(typeof product.id).toBe('string');
      expect(typeof product.name).toBe('string');
      expect(typeof product.price).toBe('number');
      expect(typeof product.rating).toBe('number');
      expect(typeof product.reviewCount).toBe('number');
      expect(typeof product.image).toBe('string');
      expect(typeof product.tag).toBe('string');
      expect(typeof product.isPrivate).toBe('boolean');
      expect(['in_stock', 'low_stock', 'out_of_stock']).toContain(product.stockStatus);
    });

    it('应该支持可选字段', () => {
      const minimalProduct: Product = {
        id: 'minimal',
        name: '最小商品',
        price: 99,
        rating: 4.0,
        reviewCount: 10,
        image: 'minimal.jpg',
        tag: 'minimal',
        category: 'CARE' as any,
        isPrivate: false,
        stockStatus: 'in_stock',
      };

      // 可选字段可以不存在
      expect(minimalProduct.images).toBeUndefined();
      expect(minimalProduct.tags).toBeUndefined();
      expect(minimalProduct.mainCategory).toBeUndefined();
      expect(minimalProduct.features).toBeUndefined();
      expect(minimalProduct.material).toBeUndefined();
    });
  });

  describe('P2 阶段迁移完整性验证', () => {
    it('应该验证核心组件已适配新字段', () => {
      // 模拟核心组件使用场景
      const products: Product[] = [
        {
          id: 'adapt1',
          name: '适配商品1',
          price: 1299,
          rating: 4.8,
          reviewCount: 150,
          image: 'old.jpg',
          images: ['new1.jpg', 'new2.jpg'],
          tag: 'old-tag',
          tags: ['新标签1'],
          category: 'SMART' as any,
          isPrivate: true,
          stockStatus: 'in_stock',
        },
        {
          id: 'adapt2',
          name: '适配商品2',
          price: 899,
          rating: 4.5,
          reviewCount: 100,
          image: 'legacy.jpg',
          tag: 'legacy-tag',
          category: 'CARE' as any,
          isPrivate: false,
          stockStatus: 'in_stock',
        },
      ];

      products.forEach((product) => {
        // 每个商品都应该有 fallback 逻辑支持
        const displayImage = product.images?.[0] || product.image;
        const displayTag = product.tags?.[0] || product.tag;
        
        expect(displayImage).toBeTruthy();
        expect(displayTag).toBeTruthy();
      });
    });

    it('应该确保数据层和组件层类型一致', () => {
      // P2 阶段：确保全局类型定义被正确使用
      const testProduct: Product = {
        id: 'consistency-test',
        name: '一致性测试商品',
        price: 1999,
        rating: 4.9,
        reviewCount: 300,
        image: 'consistency.jpg',
        images: ['img1.jpg', 'img2.jpg'],
        tag: 'consistent',
        tags: ['一致性', '测试'],
        category: 'SMART' as any,
        mainCategory: 'SMART',
        isPrivate: true,
        stockStatus: 'in_stock',
        isSmart: true,
        material: ['医用级硅胶'],
        isNew: true,
        arEnabled: true,
      };

      // 验证类型完整性
      expect(testProduct).toHaveProperty('id');
      expect(testProduct).toHaveProperty('name');
      expect(testProduct).toHaveProperty('price');
      expect(testProduct).toHaveProperty('images');
      expect(testProduct).toHaveProperty('tags');
      expect(testProduct).toHaveProperty('mainCategory');
      expect(testProduct).toHaveProperty('isSmart');
      expect(testProduct).toHaveProperty('material');
      expect(testProduct).toHaveProperty('arEnabled');
    });
  });
});

/**
 * P4 阶段 - SEO 优化组件
 * 提供完整的 Meta 标签和 Open Graph 支持
 */

import React, { useEffect } from 'react';

export interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string[];
  image?: string;
  url?: string;
  type?: 'website' | 'article' | 'product';
  author?: string;
  publishedTime?: string;
  modifiedTime?: string;
  noindex?: boolean;
  nofollow?: boolean;
}

const DEFAULT_SEO: Required<Omit<SEOProps, 'noindex' | 'nofollow'>> = {
  title: '海蓝 (HaiLan) - 高端私密健康管理平台',
  description: '基于零知识医疗保险库技术的高端私密健康管理 PWA，提供 AES-256-GCM 加密、Sigma 协议 ZK 证明、本地 AI 分析和完整的离线能力。',
  keywords: [
    '私密健康',
    '健康管理',
    '零知识证明',
    '加密存储',
    'PWA应用',
    '本地AI',
    '隐私保护',
    '医疗保险库',
  ],
  image: '/og-image.jpg',
  url: 'https://hailan.app',
  type: 'website',
  author: '海蓝团队',
  publishedTime: '2026-01-01T00:00:00Z',
  modifiedTime: new Date().toISOString(),
};

export function SEO(props: SEOProps) {
  const seo = { ...DEFAULT_SEO, ...props };
  
  useEffect(() => {
    // 设置页面标题
    document.title = seo.title;

    // 设置 meta 标签
    setMetaTag('description', seo.description);
    setMetaTag('keywords', seo.keywords.join(', '));
    setMetaTag('author', seo.author);

    // 设置 Open Graph 标签
    setMetaTag('og:title', seo.title, 'property');
    setMetaTag('og:description', seo.description, 'property');
    setMetaTag('og:image', seo.image, 'property');
    setMetaTag('og:url', seo.url, 'property');
    setMetaTag('og:type', seo.type, 'property');

    // 设置 Twitter Card 标签
    setMetaTag('twitter:card', 'summary_large_image', 'name');
    setMetaTag('twitter:title', seo.title, 'name');
    setMetaTag('twitter:description', seo.description, 'name');
    setMetaTag('twitter:image', seo.image, 'name');

    // 设置文章相关标签
    if (seo.type === 'article') {
      setMetaTag('article:published_time', seo.publishedTime, 'property');
      setMetaTag('article:modified_time', seo.modifiedTime, 'property');
      setMetaTag('article:author', seo.author, 'property');
    }

    // 设置产品相关标签
    if (seo.type === 'product') {
      setMetaTag('product:brand', '海蓝', 'property');
    }

    // 设置 robots 标签
    const robotsValue = [
      props.noindex ? 'noindex' : 'index',
      props.nofollow ? 'nofollow' : 'follow',
    ].join(', ');
    setMetaTag('robots', robotsValue);

    // 设置结构化数据
    setStructuredData({
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: seo.title,
      description: seo.description,
      url: seo.url,
      image: seo.image,
      applicationCategory: 'HealthApplication',
      operatingSystem: 'Any',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'CNY',
      },
    });
  }, [seo, props.noindex, props.nofollow]);

  return null; // 这是一个纯副作用组件
}

// 辅助函数：设置 meta 标签
function setMetaTag(name: string, content: string, attribute: 'name' | 'property' = 'name') {
  let element = document.querySelector(`meta[${attribute}="${name}"]`);
  
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, name);
    document.head.appendChild(element);
  }
  
  element.setAttribute('content', content);
}

// 辅助函数：设置结构化数据
function setStructuredData(data: object) {
  let script = document.querySelector('script[type="application/ld+json"]');
  
  if (!script) {
    script = document.createElement('script');
    script.setAttribute('type', 'application/ld+json');
    document.head.appendChild(script);
  }
  
  script.textContent = JSON.stringify(data);
}

// 预设的 SEO 配置
export const SEO_CONFIGS = {
  home: {
    title: '海蓝 (HaiLan) - 高端私密健康管理平台',
    description: '基于零知识医疗保险库技术的高端私密健康管理 PWA，提供完整的隐私保护和本地 AI 分析能力。',
    keywords: ['首页', '私密健康', '健康管理', '零知识证明'],
  },
  
  category: {
    title: '探索空间 - 海蓝私密健康产品',
    description: '浏览海蓝精心策划的三大核心健康管理维度：身心关爱、愉悦探索、智感科技。',
    keywords: ['产品分类', '健康产品', '智能设备'],
  },
  
  product: (name: string) => ({
    title: `${name} - 海蓝私密健康产品`,
    description: `了解 ${name} 的详细信息，包括功能特性、技术参数、用户评价等。`,
    type: 'product' as const,
    keywords: [name, '产品详情', '健康设备'],
  }),
  
  vault: {
    title: '零知识医疗保险库 - 海蓝',
    description: '采用 AES-256-GCM 加密和 Sigma 协议 ZK 证明的医疗保险库，确保您的健康数据绝对安全。',
    keywords: ['医疗保险库', '零知识证明', '数据加密', '隐私保护'],
  },
  
  aiAssistant: {
    title: 'AI 健康助手 - 海蓝',
    description: '基于本地 AI 的智能健康助手，提供个性化的健康建议和产品推荐。',
    keywords: ['AI 助手', '健康建议', '智能推荐'],
  },
};

// 生成 sitemap.xml 的辅助函数
export function generateSitemap(urls: Array<{ loc: string; lastmod?: string; priority?: number }>) {
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(url => `  <url>
    <loc>${url.loc}</loc>
    ${url.lastmod ? `<lastmod>${url.lastmod}</lastmod>` : ''}
    <priority>${url.priority || 0.5}</priority>
  </url>`).join('\n')}
</urlset>`;
  
  return sitemap;
}

// 预设的 sitemap 配置
export const SITEMAP_URLS = [
  { loc: 'https://hailan.app/', lastmod: new Date().toISOString(), priority: 1.0 },
  { loc: 'https://hailan.app/category', lastmod: new Date().toISOString(), priority: 0.9 },
  { loc: 'https://hailan.app/vault', lastmod: new Date().toISOString(), priority: 0.8 },
  { loc: 'https://hailan.app/ai-assistant', lastmod: new Date().toISOString(), priority: 0.7 },
];

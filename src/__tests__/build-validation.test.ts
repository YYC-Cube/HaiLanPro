import { describe, it, expect, beforeAll } from 'vitest';
import { existsSync, statSync, readFileSync, readdirSync } from 'fs';
import { join } from 'path';

/**
 * 🚀 生产构建验证测试套件
 * 
 * 验证构建配置、输出和部署就绪性
 * P4.1 阶段：确保应用可安全部署到 Figma Sites
 */

describe('🏗️ Build Configuration Tests', () => {
  describe('Core Config Files', () => {
    it('should have valid package.json with build script', () => {
      expect(existsSync('package.json')).toBe(true);
      
      const pkg = JSON.parse(readFileSync('package.json', 'utf-8'));
      
      expect(pkg.scripts).toBeDefined();
      expect(pkg.scripts.build).toBe('vite build');
      expect(pkg.name).toBe('hailan-pro-prototype');
      expect(pkg.version).toBeDefined();
    });

    it('should have valid vite.config.ts', () => {
      expect(existsSync('vite.config.ts')).toBe(true);
      
      const config = readFileSync('vite.config.ts', 'utf-8');
      
      // P4.1 关键配置
      expect(config).toContain("base: './'");
      expect(config).toContain("minify: 'terser'");
      expect(config).toContain("target: 'es2015'");
      expect(config).toContain("sourcemap: false");
      expect(config).toContain('drop_console: true');
      expect(config).toContain('drop_debugger: true');
    });

    it('should have valid tsconfig.json', () => {
      expect(existsSync('tsconfig.json')).toBe(true);
      
      const tsconfig = JSON.parse(readFileSync('tsconfig.json', 'utf-8'));
      
      expect(tsconfig.compilerOptions).toBeDefined();
      expect(tsconfig.compilerOptions.jsx).toBe('react-jsx');
      expect(tsconfig.compilerOptions.target).toBe('ES2020');
      expect(tsconfig.compilerOptions.module).toBe('ESNext');
      expect(tsconfig.compilerOptions.noEmit).toBe(true);
    });
  });

  describe('Entry Points', () => {
    it('should have valid index.html', () => {
      expect(existsSync('index.html')).toBe(true);
      
      const html = readFileSync('index.html', 'utf-8');
      
      expect(html).toContain('<div id="root">');
      expect(html).toContain('./src/main.tsx');
      expect(html).toContain('./manifest.json');
      expect(html).toContain('lang="zh-CN"');
      expect(html).toContain('海蓝 (HaiLan)');
    });

    it('should have valid main.tsx', () => {
      expect(existsSync('src/main.tsx')).toBe(true);
      
      const main = readFileSync('src/main.tsx', 'utf-8');
      
      expect(main).toContain("import * as React from 'react'");
      expect(main).toContain("import * as ReactDOM from 'react-dom/client'");
      expect(main).toContain("import App from './app/App'");
      expect(main).toContain("ReactDOM.createRoot");
    });

    it('should have valid App.tsx', () => {
      expect(existsSync('src/app/App.tsx')).toBe(true);
      
      const app = readFileSync('src/app/App.tsx', 'utf-8');
      
      expect(app).toContain('export default function App');
      expect(app).toContain('React.lazy');
      expect(app).toContain('CustomRouter');
    });
  });

  describe('Dependencies', () => {
    it('should have terser installed for production minification', () => {
      const pkg = JSON.parse(readFileSync('package.json', 'utf-8'));
      
      expect(pkg.dependencies.terser).toBeDefined();
      expect(pkg.dependencies.terser).toMatch(/^\^?5\./);
    });

    it('should have correct React versions', () => {
      const pkg = JSON.parse(readFileSync('package.json', 'utf-8'));
      
      expect(pkg.dependencies.react).toBe('18.2.0');
      expect(pkg.dependencies['react-dom']).toBe('18.2.0');
      
      // pnpm overrides
      expect(pkg.pnpm.overrides.react).toBe('18.2.0');
      expect(pkg.pnpm.overrides['react-dom']).toBe('18.2.0');
    });

    it('should have all required build dependencies', () => {
      const pkg = JSON.parse(readFileSync('package.json', 'utf-8'));
      
      expect(pkg.devDependencies['@vitejs/plugin-react']).toBeDefined();
      expect(pkg.devDependencies['@tailwindcss/vite']).toBeDefined();
      expect(pkg.devDependencies['tailwindcss']).toBeDefined();
      expect(pkg.devDependencies['vite']).toBeDefined();
    });
  });

  describe('React Dedupe Configuration', () => {
    it('should configure React dedupe in vite.config.ts', () => {
      const config = readFileSync('vite.config.ts', 'utf-8');
      
      expect(config).toContain('dedupe:');
      expect(config).toContain('"react"');
      expect(config).toContain('"react-dom"');
      expect(config).toContain('"react/jsx-runtime"');
      expect(config).toContain('"scheduler"');
    });

    it('should have pnpm overrides for React', () => {
      const pkg = JSON.parse(readFileSync('package.json', 'utf-8'));
      
      expect(pkg.pnpm).toBeDefined();
      expect(pkg.pnpm.overrides).toBeDefined();
      expect(pkg.pnpm.overrides.react).toBe('18.2.0');
      expect(pkg.pnpm.overrides['react-dom']).toBe('18.2.0');
    });
  });

  describe('Build Optimization', () => {
    it('should configure manual chunks for code splitting', () => {
      const config = readFileSync('vite.config.ts', 'utf-8');
      
      expect(config).toContain('manualChunks');
      expect(config).toContain('vendor-react');
      expect(config).toContain('vendor-ui');
      expect(config).toContain('vendor-router');
      expect(config).toContain('vendor-libs');
    });

    it('should configure asset naming strategy', () => {
      const config = readFileSync('vite.config.ts', 'utf-8');
      
      expect(config).toContain('chunkFileNames');
      expect(config).toContain('entryFileNames');
      expect(config).toContain('assetFileNames');
      expect(config).toContain('[hash]');
    });

    it('should configure terser options', () => {
      const config = readFileSync('vite.config.ts', 'utf-8');
      
      expect(config).toContain('terserOptions');
      expect(config).toContain('compress');
      expect(config).toContain('drop_console: true');
      expect(config).toContain('drop_debugger: true');
    });

    it('should configure asset inline limit', () => {
      const config = readFileSync('vite.config.ts', 'utf-8');
      
      expect(config).toContain('assetsInlineLimit');
      expect(config).toMatch(/assetsInlineLimit:\s*4096/);
    });
  });
});

describe('📦 PWA Configuration Tests', () => {
  describe('Service Worker', () => {
    it('should have Service Worker file', () => {
      expect(existsSync('public/sw.js')).toBe(true);
      
      const sw = readFileSync('public/sw.js', 'utf-8');
      
      expect(sw).toContain('Service Worker for HaiLan PWA');
      expect(sw).toContain("addEventListener('install'");
      expect(sw).toContain("addEventListener('activate'");
      expect(sw).toContain("addEventListener('fetch'");
      expect(sw).toContain('CACHE_VERSION');
    });

    it('should configure cache strategies', () => {
      const sw = readFileSync('public/sw.js', 'utf-8');
      
      expect(sw).toContain('cacheFirst');
      expect(sw).toContain('networkFirst');
      expect(sw).toContain('STATIC_CACHE');
      expect(sw).toContain('DYNAMIC_CACHE');
      expect(sw).toContain('IMAGE_CACHE');
      expect(sw).toContain('CRYPTO_CACHE');
    });

    it('should handle offline scenarios', () => {
      const sw = readFileSync('public/sw.js', 'utf-8');
      
      expect(sw).toContain('offline.html');
      expect(sw).toContain('Service Unavailable');
      expect(sw).toContain('离线状态');
    });
  });

  describe('Manifest', () => {
    it('should have valid manifest.json', () => {
      expect(existsSync('public/manifest.json')).toBe(true);
      
      const manifest = JSON.parse(readFileSync('public/manifest.json', 'utf-8'));
      
      expect(manifest.name).toBe('海蓝 - 智能情趣健康生活管理平台');
      expect(manifest.short_name).toBe('海蓝');
      expect(manifest.start_url).toBe('./');
      expect(manifest.scope).toBe('./');
      expect(manifest.display).toBe('standalone');
      expect(manifest.lang).toBe('zh-CN');
    });

    it('should configure PWA display settings', () => {
      const manifest = JSON.parse(readFileSync('public/manifest.json', 'utf-8'));
      
      expect(manifest.display).toBe('standalone');
      expect(manifest.orientation).toBe('portrait-primary');
      expect(manifest.theme_color).toBe('#0056b3');
      expect(manifest.background_color).toBe('#FFFFFF');
    });

    it('should define PWA icons', () => {
      const manifest = JSON.parse(readFileSync('public/manifest.json', 'utf-8'));
      
      expect(manifest.icons).toBeDefined();
      expect(manifest.icons.length).toBeGreaterThan(0);
      
      manifest.icons.forEach((icon: any) => {
        expect(icon.src).toBeDefined();
        expect(icon.sizes).toBeDefined();
        expect(icon.type).toBe('image/png');
      });
    });

    it('should define PWA shortcuts', () => {
      const manifest = JSON.parse(readFileSync('public/manifest.json', 'utf-8'));
      
      expect(manifest.shortcuts).toBeDefined();
      expect(manifest.shortcuts.length).toBeGreaterThan(0);
      
      const shortcuts = manifest.shortcuts;
      const shortcutNames = shortcuts.map((s: any) => s.name);
      
      expect(shortcutNames).toContain('商品搜索');
      expect(shortcutNames).toContain('我的订单');
      expect(shortcutNames).toContain('购物车');
    });
  });

  describe('Offline Page', () => {
    it('should have offline.html', () => {
      expect(existsSync('public/offline.html')).toBe(true);
      
      const offline = readFileSync('public/offline.html', 'utf-8');
      
      expect(offline).toContain('<!DOCTYPE html>');
      expect(offline).toContain('离线模式');
      expect(offline).toBeTruthy();
    });
  });

  describe('Service Worker Registration', () => {
    it('should have SW registration utility', () => {
      expect(existsSync('src/lib/registerServiceWorker.ts')).toBe(true);
      
      const register = readFileSync('src/lib/registerServiceWorker.ts', 'utf-8');
      
      expect(register).toContain('registerServiceWorker');
      expect(register).toContain("navigator.serviceWorker.register");
    });
  });
});

describe('🔒 Security & Privacy Tests', () => {
  describe('Sensitive Data Handling', () => {
    it('should not include API keys in source code', () => {
      const files = [
        'src/lib/supabase.ts',
        'src/app/App.tsx',
        'vite.config.ts',
      ];
      
      files.forEach(file => {
        if (existsSync(file)) {
          const content = readFileSync(file, 'utf-8');
          
          // 应该使用环境变量，不是硬编码
          expect(content).not.toMatch(/[a-z0-9]{64}/i); // API key pattern
          expect(content).not.toContain('sk_live_');
          expect(content).not.toContain('pk_live_');
        }
      });
    });

    it('should configure console removal in production', () => {
      const config = readFileSync('vite.config.ts', 'utf-8');
      
      expect(config).toContain('drop_console: true');
      expect(config).toContain('drop_debugger: true');
    });
  });

  describe('Privacy Context', () => {
    it('should have PrivacyContext configured', () => {
      expect(existsSync('src/app/context/PrivacyContext.tsx')).toBe(true);
      
      const privacy = readFileSync('src/app/context/PrivacyContext.tsx', 'utf-8');
      
      expect(privacy).toContain('PrivacyProvider');
      expect(privacy).toContain('usePrivacy');
    });
  });
});

describe('🎨 Asset & Resource Tests', () => {
  describe('Static Assets', () => {
    it('should use relative paths in index.html', () => {
      const html = readFileSync('index.html', 'utf-8');
      
      expect(html).toContain('./src/main.tsx');
      expect(html).toContain('./manifest.json');
      expect(html).not.toContain('href="/');
      expect(html).not.toContain('src="/');
    });

    it('should use relative paths in manifest.json', () => {
      const manifest = JSON.parse(readFileSync('public/manifest.json', 'utf-8'));
      
      expect(manifest.start_url).toBe('./');
      expect(manifest.scope).toBe('./');
      
      if (manifest.icons) {
        manifest.icons.forEach((icon: any) => {
          expect(icon.src).toMatch(/^\.?\//);
        });
      }
    });
  });

  describe('Lazy Loading', () => {
    it('should implement lazy loading for pages', () => {
      const app = readFileSync('src/app/App.tsx', 'utf-8');
      
      expect(app).toContain('React.lazy');
      expect(app).toContain('lazyNamed');
      expect(app).toContain('import(');
      
      // 检查关键页面的懒加载
      expect(app).toContain('@/app/pages/home/HomePage');
      expect(app).toContain('@/app/pages/category/CategoryPage');
      expect(app).toContain('@/app/pages/product/ProductDetailPage');
    });

    it('should handle lazy loading errors', () => {
      const app = readFileSync('src/app/App.tsx', 'utf-8');
      
      expect(app).toContain('.catch(');
      expect(app).toContain('模块加载失败');
      expect(app).toContain('window.location.reload');
    });
  });
});

describe('🧪 Testing Infrastructure', () => {
  describe('Test Configuration', () => {
    it('should have vitest.config.ts', () => {
      expect(existsSync('vitest.config.ts')).toBe(true);
      
      const config = readFileSync('vitest.config.ts', 'utf-8');
      
      expect(config).toContain("environment: 'jsdom'");
      expect(config).toContain('setupFiles');
      expect(config).toContain('coverage');
    });

    it('should have test setup file', () => {
      expect(existsSync('src/tests/setup.ts')).toBe(true);
    });
  });

  describe('Test Scripts', () => {
    it('should have test scripts in package.json', () => {
      const pkg = JSON.parse(readFileSync('package.json', 'utf-8'));
      
      expect(pkg.scripts.test).toBe('vitest');
      expect(pkg.scripts['test:ui']).toBe('vitest --ui');
      expect(pkg.scripts['test:coverage']).toBe('vitest --coverage');
    });
  });
});

describe('📊 Build Output Validation', () => {
  describe('Expected Directory Structure', () => {
    it('should follow standard project structure', () => {
      const requiredDirs = [
        'src',
        'src/app',
        'src/app/pages',
        'src/app/components',
        'src/app/context',
        'src/lib',
        'src/styles',
        'public',
      ];
      
      requiredDirs.forEach(dir => {
        expect(existsSync(dir)).toBe(true);
      });
    });
  });

  describe('Critical Files Presence', () => {
    it('should have all critical files', () => {
      const criticalFiles = [
        'package.json',
        'vite.config.ts',
        'tsconfig.json',
        'index.html',
        'src/main.tsx',
        'src/app/App.tsx',
        'public/manifest.json',
        'public/sw.js',
      ];
      
      criticalFiles.forEach(file => {
        expect(existsSync(file)).toBe(true);
      });
    });
  });
});

describe('🚀 Figma Sites Deployment Tests', () => {
  describe('Deployment Configuration', () => {
    it('should use relative base path for Figma Sites', () => {
      const config = readFileSync('vite.config.ts', 'utf-8');
      
      expect(config).toContain("base: './'");
      expect(config).not.toContain("base: '/'");
    });

    it('should not have absolute paths in critical files', () => {
      const html = readFileSync('index.html', 'utf-8');
      const manifest = readFileSync('public/manifest.json', 'utf-8');
      
      // index.html 应该用相对路径
      expect(html).not.toMatch(/href="\/(?!\/)/);
      expect(html).not.toMatch(/src="\/(?!\/)/);
      
      // manifest.json 应该用相对路径
      expect(manifest).not.toContain('"start_url": "/"');
      expect(manifest).toContain('"start_url": "./"');
    });
  });

  describe('Service Worker Paths', () => {
    it('should use relative paths in Service Worker', () => {
      const sw = readFileSync('public/sw.js', 'utf-8');
      
      // 检查静态资源列表
      expect(sw).toContain("'./'");
      expect(sw).toContain("'index.html'");
      expect(sw).toContain("'offline.html'");
    });
  });
});

/**
 * 🎯 Build Readiness Score
 * 
 * 计算构建就绪度分数
 */
describe('🎯 Build Readiness Summary', () => {
  it('should calculate overall build readiness score', () => {
    const checks = {
      coreConfig: existsSync('vite.config.ts') && existsSync('package.json'),
      entryPoints: existsSync('index.html') && existsSync('src/main.tsx'),
      pwa: existsSync('public/sw.js') && existsSync('public/manifest.json'),
      dependencies: existsSync('node_modules'),
      tests: existsSync('vitest.config.ts'),
    };
    
    const score = Object.values(checks).filter(Boolean).length;
    const total = Object.keys(checks).length;
    const percentage = (score / total) * 100;
    
    console.log(`\n${'='.repeat(60)}`);
    console.log('🎯 Build Readiness Score'.padEnd(60));
    console.log('='.repeat(60));
    console.log(`Core Configuration:  ${checks.coreConfig ? '✅' : '❌'} PASS`);
    console.log(`Entry Points:        ${checks.entryPoints ? '✅' : '❌'} PASS`);
    console.log(`PWA Configuration:   ${checks.pwa ? '✅' : '❌'} PASS`);
    console.log(`Dependencies:        ${checks.dependencies ? '✅' : '❌'} PASS`);
    console.log(`Test Infrastructure: ${checks.tests ? '✅' : '❌'} PASS`);
    console.log('='.repeat(60));
    console.log(`Overall Score: ${score}/${total} (${percentage.toFixed(1)}%)`);
    console.log('='.repeat(60));
    
    if (percentage === 100) {
      console.log('✅ 应用完全准备好进行生产构建！');
      console.log('可以安全执行: pnpm run build');
    } else {
      console.log('⚠️  存在一些配置问题，请检查上面的失败项');
    }
    console.log('='.repeat(60) + '\n');
    
    expect(percentage).toBeGreaterThanOrEqual(80);
  });
});

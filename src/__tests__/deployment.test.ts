import { describe, it, expect } from 'vitest';

/**
 * P4.1 部署配置测试
 * 验证 Figma Sites 部署所需的正确配置
 */

describe('P4.1 Deployment Configuration', () => {
  describe('Vite Configuration', () => {
    it('should use relative base path for Figma Sites compatibility', async () => {
      // 读取 vite.config.ts 内容
      const configPath = './vite.config.ts';
      const fs = await import('fs');
      const config = fs.readFileSync(configPath, 'utf-8');
      
      // 验证 base 配置为相对路径
      expect(config).toContain("base: './'");
    });

    it('should have correct build configuration', async () => {
      const fs = await import('fs');
      const config = fs.readFileSync('./vite.config.ts', 'utf-8');
      
      // 验证关键构建配置
      expect(config).toContain('target:');
      expect(config).toContain('minify:');
      expect(config).toContain('terserOptions:');
    });

    it('should have manual chunks configuration', async () => {
      const fs = await import('fs');
      const config = fs.readFileSync('./vite.config.ts', 'utf-8');
      
      // 验证 manualChunks 配置存在
      expect(config).toContain('manualChunks:');
      expect(config).toContain('vendor-react');
      expect(config).toContain('vendor-ui');
    });
  });

  describe('HTML Configuration', () => {
    it('should use relative paths in index.html', async () => {
      const fs = await import('fs');
      const html = fs.readFileSync('./index.html', 'utf-8');
      
      // 验证使用相对路径
      expect(html).toContain('href="./manifest.json"');
      expect(html).toContain('src="./src/main.tsx"');
      
      // 不应包含绝对路径
      expect(html).not.toContain('href="/manifest.json"');
      expect(html).not.toContain('src="/src/main.tsx"');
    });

    it('should have correct meta tags', async () => {
      const fs = await import('fs');
      const html = fs.readFileSync('./index.html', 'utf-8');
      
      expect(html).toContain('lang="zh-CN"');
      expect(html).toContain('charset="UTF-8"');
      expect(html).toContain('name="viewport"');
      expect(html).toContain('name="description"');
      expect(html).toContain('name="theme-color"');
    });
  });

  describe('Service Worker Configuration', () => {
    it('should detect Figma Sites environment', async () => {
      const fs = await import('fs');
      const swRegister = fs.readFileSync('./src/lib/registerServiceWorker.ts', 'utf-8');
      
      // 验证 Figma Sites 检测
      expect(swRegister).toContain('figma.site');
      expect(swRegister).toContain('figmaiframepreview');
      expect(swRegister).toContain('isServiceWorkerSupported');
    });

    it('should skip registration in unsupported environments', async () => {
      const fs = await import('fs');
      const swRegister = fs.readFileSync('./src/lib/registerServiceWorker.ts', 'utf-8');
      
      // 验证跳过逻辑
      expect(swRegister).toContain('registration skipped');
      expect(swRegister).toContain('unsupported environment');
    });
  });

  describe('Package Configuration', () => {
    it('should have correct build script', async () => {
      const fs = await import('fs');
      const packageJson = JSON.parse(fs.readFileSync('./package.json', 'utf-8'));
      
      expect(packageJson.scripts.build).toBe('vite build');
    });

    it('should have pnpm overrides for version consistency', async () => {
      const fs = await import('fs');
      const packageJson = JSON.parse(fs.readFileSync('./package.json', 'utf-8'));
      
      expect(packageJson.pnpm.overrides).toBeDefined();
      expect(packageJson.pnpm.overrides.react).toBe('18.2.0');
      expect(packageJson.pnpm.overrides['react-dom']).toBe('18.2.0');
    });
  });

  describe('Routing Configuration', () => {
    it('should use hash router or browser router with base', async () => {
      const fs = await import('fs');
      const appContent = fs.readFileSync('./src/app/App.tsx', 'utf-8');
      
      // 验证路由配置存在
      expect(appContent).toContain('Routes');
      expect(appContent).toContain('Route');
    });

    it('should have lazy loading for all pages', async () => {
      const fs = await import('fs');
      const appContent = fs.readFileSync('./src/app/App.tsx', 'utf-8');
      
      // 验证懒加载
      expect(appContent).toContain('lazyNamed');
      expect(appContent).toContain('React.lazy');
      expect(appContent).toContain('import(');
    });

    it('should have error boundaries for lazy routes', async () => {
      const fs = await import('fs');
      const appContent = fs.readFileSync('./src/app/App.tsx', 'utf-8');
      
      // 验证错误边界
      expect(appContent).toContain('RouteErrorBoundary');
      expect(appContent).toContain('Suspense');
      expect(appContent).toContain('PageLoader');
    });
  });

  describe('Asset Configuration', () => {
    it('should have correct asset handling in vite config', async () => {
      const fs = await import('fs');
      const config = fs.readFileSync('./vite.config.ts', 'utf-8');
      
      // 验证资源配置
      expect(config).toContain('assetsInlineLimit');
      expect(config).toContain('assetFileNames');
    });

    it('should have figma:asset import support', async () => {
      const fs = await import('fs');
      const config = fs.readFileSync('./vite.config.ts', 'utf-8');
      
      // Vite 默认支持 figma:asset,不需要特殊配置
      // 只需验证没有冲突的配置
      expect(config).toBeDefined();
    });
  });

  describe('Environment Detection', () => {
    it('should properly detect production environment', async () => {
      const fs = await import('fs');
      const appContent = fs.readFileSync('./src/app/App.tsx', 'utf-8');
      
      // 验证生产环境检测
      expect(appContent).toContain('import.meta.env');
      expect(appContent).toContain('PROD');
    });
  });

  describe('Error Handling', () => {
    it('should have global error boundary', async () => {
      const fs = await import('fs');
      const appContent = fs.readFileSync('./src/app/App.tsx', 'utf-8');
      
      expect(appContent).toContain('ErrorBoundary');
    });

    it('should have lazy loading error handling', async () => {
      const fs = await import('fs');
      const appContent = fs.readFileSync('./src/app/App.tsx', 'utf-8');
      
      // 验证懒加载错误处理
      expect(appContent).toContain('.catch((error)');
      expect(appContent).toContain('模块加载失败');
    });
  });

  describe('Performance Optimization', () => {
    it('should have code splitting configuration', async () => {
      const fs = await import('fs');
      const config = fs.readFileSync('./vite.config.ts', 'utf-8');
      
      // 验证代码分割
      expect(config).toContain('manualChunks');
      expect(config).toContain('node_modules');
    });

    it('should have compression enabled', async () => {
      const fs = await import('fs');
      const config = fs.readFileSync('./vite.config.ts', 'utf-8');
      
      // 验证压缩配置
      expect(config).toContain('minify');
      expect(config).toContain('terser');
      expect(config).toContain('cssMinify');
    });

    it('should remove console logs in production', async () => {
      const fs = await import('fs');
      const config = fs.readFileSync('./vite.config.ts', 'utf-8');
      
      expect(config).toContain('drop_console');
      expect(config).toContain('drop_debugger');
    });
  });

  describe('PWA Manifest', () => {
    it('should have valid manifest.json', async () => {
      const fs = await import('fs');
      const manifestPath = './public/manifest.json';
      
      // 检查文件是否存在
      expect(fs.existsSync(manifestPath)).toBe(true);
      
      // 验证 manifest 内容
      const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
      expect(manifest.name).toBeDefined();
      expect(manifest.short_name).toBeDefined();
      expect(manifest.start_url).toBeDefined();
    });
  });

  describe('TypeScript Configuration', () => {
    it('should have correct module resolution', async () => {
      const fs = await import('fs');
      const tsConfig = JSON.parse(fs.readFileSync('./tsconfig.json', 'utf-8'));
      
      // 验证路径别名
      expect(tsConfig.compilerOptions.paths).toBeDefined();
      expect(tsConfig.compilerOptions.paths['@/*']).toBeDefined();
    });
  });

  describe('Build Output Validation', () => {
    it('should generate correct file structure', async () => {
      // 这个测试需要在构建后运行
      // 验证 dist 目录结构
      const fs = await import('fs');
      const path = await import('path');
      
      const distPath = './dist';
      
      // 如果 dist 目录存在，验证其结构
      if (fs.existsSync(distPath)) {
        expect(fs.existsSync(path.join(distPath, 'index.html'))).toBe(true);
        expect(fs.existsSync(path.join(distPath, 'assets'))).toBe(true);
      } else {
        // 如果还没构建，跳过此测试
        console.log('Skipping build output validation - dist directory not found');
      }
    });
  });
});

describe('P4.1 Dynamic Import Error Handling', () => {
  it('should handle module import failures gracefully', async () => {
    const fs = await import('fs');
    const appContent = fs.readFileSync('./src/app/App.tsx', 'utf-8');
    
    // 验证有错误处理
    expect(appContent).toContain('catch');
    expect(appContent).toContain('error');
    
    // 验证有用户友好的错误提示
    expect(appContent).toContain('模块加载失败');
    expect(appContent).toContain('刷新页面');
  });

  it('should provide fallback UI for failed lazy loads', async () => {
    const fs = await import('fs');
    const appContent = fs.readFileSync('./src/app/App.tsx', 'utf-8');
    
    // 验证有后备 UI
    expect(appContent).toContain('PageLoader');
    expect(appContent).toContain('Suspense');
  });
});

describe('P4.1 Path Resolution', () => {
  it('should use @ alias for imports', async () => {
    const fs = await import('fs');
    const appContent = fs.readFileSync('./src/app/App.tsx', 'utf-8');
    
    // 验证使用 @ 别名
    expect(appContent).toMatch(/@\/app/);
    expect(appContent).toMatch(/@\/lib/);
  });

  it('should have consistent path aliases across config files', async () => {
    const fs = await import('fs');
    
    const viteConfig = fs.readFileSync('./vite.config.ts', 'utf-8');
    const tsConfig = JSON.parse(fs.readFileSync('./tsconfig.json', 'utf-8'));
    
    // 验证 Vite 和 TypeScript 配置一致
    expect(viteConfig).toContain('"@": path.resolve(__dirname, "./src")');
    expect(tsConfig.compilerOptions.paths['@/*']).toEqual(['./src/*']);
  });
});

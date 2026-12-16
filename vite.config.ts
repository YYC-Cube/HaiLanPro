import path from "path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  // P4.1 Figma Sites 部署配置
  base: './', // 使用相对路径，适配 Figma Sites 和其他 CDN 部署
  
  plugins: [react(), tailwindcss()],
  resolve: {
    // Force ALL packages to use the single project-level copy of React.
    // Prevents any dependency from pulling in a second React instance.
    dedupe: [
      "react",
      "react-dom",
      "react/jsx-runtime",
      "react/jsx-dev-runtime",
      "scheduler",
    ],
    alias: {
      "@": path.resolve(__dirname, "./src"),
      // NOTE: Do NOT alias "react" or "react-dom" here.
      // React 18.2 is a CJS module; explicit aliases break Vite's CJS→ESM interop,
      // causing "does not provide an export named 'default'" errors.
      // Use resolve.dedupe + pnpm.overrides instead for single-instance enforcement.
    },
  },
  optimizeDeps: {
    // Pre-bundle these so Vite never attempts a nested resolution
    include: [
      "react",
      "react-dom",
      "react/jsx-runtime",
      "react/jsx-dev-runtime",
      "scheduler",
      "@emotion/is-prop-valid",
      "framer-motion",
    ],
    // NEVER add `exclude` here — it caused white-screen in the past
  },
  build: {
    // P4 生产构建优化
    target: 'es2015', // 支持更多浏览器
    minify: 'terser', // 使用 terser 压缩
    terserOptions: {
      compress: {
        drop_console: true, // 生产环境移除 console
        drop_debugger: true, // 移除 debugger
      },
    },
    cssMinify: true, // CSS 压缩
    sourcemap: false, // 生产环境不生成 sourcemap
    chunkSizeWarningLimit: 1000, // chunk 大小警告限制
    
    // 代码分割优化
    rollupOptions: {
      output: {
        // 智能分包策略 - 使用更安全的方式
        manualChunks: (id) => {
          // 第三方库分组
          if (id.includes('node_modules')) {
            // React 核心库
            if (id.includes('react') || id.includes('react-dom') || id.includes('scheduler')) {
              return 'vendor-react';
            }
            // UI 组件库
            if (id.includes('@radix-ui') || id.includes('@mui')) {
              return 'vendor-ui';
            }
            // 路由和状态管理
            if (id.includes('react-router') || id.includes('framer-motion')) {
              return 'vendor-router';
            }
            // 其他第三方库
            return 'vendor-libs';
          }
          // 不对应用代码进行手动分包，让 Vite 自动处理
          return undefined;
        },
        // 文件命名策略
        chunkFileNames: 'assets/js/[name]-[hash].js',
        entryFileNames: 'assets/js/[name]-[hash].js',
        assetFileNames: 'assets/[ext]/[name]-[hash].[ext]',
      },
    },
    
    // 压缩优化
    assetsInlineLimit: 4096, // 小于 4kb 的资源内联
    reportCompressedSize: false, // 不报告压缩大小（加快构建）
  },
  
  // 性能优化
  server: {
    fs: {
      strict: false, // 允许访问工作区外的文件
    },
  },
  
  // 预览服务器配置
  preview: {
    port: 4173,
    strictPort: true,
  },
});
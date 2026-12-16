# 海蓝应用部署指南

**版本**: 1.0.0  
**最后更新**: 2026年3月2日  
**适用范围**: DevOps、运维、开发者

---

## 📋 目录

1. [环境要求](#环境要求)
2. [本地开发](#本地开发)
3. [构建生产版本](#构建生产版本)
4. [部署方案](#部署方案)
5. [性能优化](#性能优化)
6. [监控和维护](#监控和维护)
7. [故障排除](#故障排除)

---

## 环境要求

### 开发环境

- **Node.js**: >= 18.0.0
- **pnpm**: >= 8.0.0
- **操作系统**: Windows / macOS / Linux

### 生产环境

- **Node.js**: >= 18.0.0（如需 SSR）
- **Web 服务器**: Nginx / Apache / Caddy
- **HTTPS**: 必需（PWA 要求）
- **域名**: 推荐使用独立域名

---

## 本地开发

### 1. 克隆项目

```bash
git clone https://github.com/YYC-Cube/hailan-pro-prototype.git
cd hailan-pro-prototype
```

### 2. 安装依赖

```bash
# 使用 pnpm（推荐）
pnpm install

# 或使用 npm
npm install
```

### 3. 启动开发服务器

```bash
pnpm dev
```

访问 `http://localhost:5173`

### 4. 运行测试

```bash
# 运行所有测试
pnpm test

# 运行测试（UI 模式）
pnpm test:ui

# 生成覆盖率报告
pnpm test:coverage
```

---

## 构建生产版本

### 1. 构建命令

```bash
pnpm build
```

构建产物位于 `/dist` 目录。

### 2. 预览构建结果

```bash
pnpm preview
```

访问 `http://localhost:4173`

### 3. 构建产物结构

```
dist/
├── index.html                    # 入口 HTML
├── assets/
│   ├── js/
│   │   ├── main-[hash].js       # 主应用代码
│   │   ├── vendor-react-[hash].js   # React 核心
│   │   ├── vendor-ui-[hash].js      # UI 组件库
│   │   ├── vendor-router-[hash].js  # 路由和动画
│   │   └── vendor-libs-[hash].js    # 其他依赖
│   ├── css/
│   │   └── main-[hash].css      # 样式文件
│   └── images/
│       └── [optimized images]   # 优化后的图片
└── [other static assets]
```

### 4. 构建优化

P4 阶段的构建配置已经包含以下优化：

- ✅ **代码分割**: 智能分包（React、UI、Router、其他）
- ✅ **Tree Shaking**: 移除未使用的代码
- ✅ **压缩**: Terser 压缩 JS 和 CSS
- ✅ **资源内联**: 小于 4KB 的资源自动内联
- ✅ **移除 console**: 生产环境自动移除
- ✅ **文件哈希**: 缓存破坏支持

---

## 部署方案

### 方案一：静态托管（推荐）

适用于 Vercel、Netlify、GitHub Pages 等平台。

#### Vercel 部署

1. **连接仓库**

```bash
# 安装 Vercel CLI
npm i -g vercel

# 登录并部署
vercel
```

2. **配置文件** (`vercel.json`)

```json
{
  "buildCommand": "pnpm build",
  "outputDirectory": "dist",
  "devCommand": "pnpm dev",
  "installCommand": "pnpm install",
  "framework": "vite",
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ],
  "headers": [
    {
      "source": "/assets/(.*)",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "public, max-age=31536000, immutable"
        }
      ]
    }
  ]
}
```

#### Netlify 部署

1. **配置文件** (`netlify.toml`)

```toml
[build]
  command = "pnpm build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[[headers]]
  for = "/assets/*"
  [headers.values]
    Cache-Control = "public, max-age=31536000, immutable"
```

### 方案二：自托管（Nginx）

#### 1. 安装 Nginx

```bash
# Ubuntu/Debian
sudo apt update
sudo apt install nginx

# CentOS/RHEL
sudo yum install nginx
```

#### 2. Nginx 配置

创建 `/etc/nginx/sites-available/hailan.conf`:

```nginx
# 缓存配置
proxy_cache_path /var/cache/nginx levels=1:2 keys_zone=hailan_cache:10m max_size=1g inactive=60m use_temp_path=off;

# HTTP 到 HTTPS 重定向
server {
    listen 80;
    server_name hailan.app www.hailan.app;
    return 301 https://$server_name$request_uri;
}

# HTTPS 配置
server {
    listen 443 ssl http2;
    server_name hailan.app www.hailan.app;

    # SSL 证书
    ssl_certificate /etc/letsencrypt/live/hailan.app/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/hailan.app/privkey.pem;
    
    # SSL 优化
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;

    # 根目录
    root /var/www/hailan/dist;
    index index.html;

    # Gzip 压缩
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json;

    # 缓存配置
    location ~* \.(js|css|png|jpg|jpeg|gif|svg|ico|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
        access_log off;
    }

    # SPA 路由支持
    location / {
        try_files $uri $uri/ /index.html;
    }

    # 安全头
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header Content-Security-Policy "default-src 'self' https:; script-src 'self' 'unsafe-inline' 'unsafe-eval' https:; style-src 'self' 'unsafe-inline' https:; img-src 'self' data: https:; font-src 'self' data: https:;" always;

    # PWA 支持
    location /service-worker.js {
        add_header Cache-Control "no-cache, no-store, must-revalidate";
        add_header Pragma "no-cache";
        add_header Expires "0";
    }

    # API 代理（如需要）
    location /api/ {
        proxy_pass https://api.hailan.app/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

#### 3. 启用配置

```bash
# 创建符号链接
sudo ln -s /etc/nginx/sites-available/hailan.conf /etc/nginx/sites-enabled/

# 测试配置
sudo nginx -t

# 重启 Nginx
sudo systemctl restart nginx
```

### 方案三：Docker 部署

#### 1. Dockerfile

```dockerfile
# 构建阶段
FROM node:18-alpine AS builder

WORKDIR /app

# 安装 pnpm
RUN npm install -g pnpm

# 复制依赖文件
COPY package.json pnpm-lock.yaml ./

# 安装依赖
RUN pnpm install --frozen-lockfile

# 复制源代码
COPY . .

# 构建
RUN pnpm build

# 生产阶段
FROM nginx:alpine

# 复制构建产物
COPY --from=builder /app/dist /usr/share/nginx/html

# 复制 Nginx 配置
COPY nginx.conf /etc/nginx/conf.d/default.conf

# 暴露端口
EXPOSE 80

# 启动 Nginx
CMD ["nginx", "-g", "daemon off;"]
```

#### 2. docker-compose.yml

```yaml
version: '3.8'

services:
  hailan:
    build:
      context: .
      dockerfile: Dockerfile
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./dist:/usr/share/nginx/html:ro
      - ./nginx.conf:/etc/nginx/conf.d/default.conf:ro
      - ./ssl:/etc/nginx/ssl:ro
    restart: unless-stopped
    environment:
      - NODE_ENV=production
```

#### 3. 部署命令

```bash
# 构建镜像
docker-compose build

# 启动服务
docker-compose up -d

# 查看日志
docker-compose logs -f

# 停止服务
docker-compose down
```

---

## 性能优化

### 1. CDN 配置

推荐使用 CDN 加速静态资源：

```bash
# Cloudflare
# 在 Cloudflare 控制面板配置 CDN

# 或使用其他 CDN
# Alibaba Cloud CDN
# Tencent Cloud CDN
# AWS CloudFront
```

### 2. 图片优化

```bash
# 使用 sharp 优化图片
npm install -g sharp-cli

# 批量压缩
sharp-cli -i public/images/* -o dist/images/ -q 80
```

### 3. 预加载关键资源

在 `index.html` 中添加：

```html
<link rel="preload" href="/assets/js/main-[hash].js" as="script">
<link rel="preload" href="/assets/css/main-[hash].css" as="style">
<link rel="dns-prefetch" href="https://api.hailan.app">
<link rel="preconnect" href="https://cdn.hailan.app">
```

### 4. 启用 HTTP/2

确保服务器支持 HTTP/2（Nginx 示例已包含）。

---

## 监控和维护

### 1. 性能监控

使用内置的性能监控工具：

```javascript
// 在控制台查看性能报告
__showPerformanceReport()
```

或集成第三方监控：

- Google Analytics
- Sentry
- New Relic
- LogRocket

### 2. 错误监控

```javascript
// 查看错误报告
__showErrorReport()

// 导出错误日志
__exportErrors()
```

### 3. 日志管理

配置日志收集：

```nginx
# Nginx 日志
access_log /var/log/nginx/hailan-access.log;
error_log /var/log/nginx/hailan-error.log;
```

### 4. 定期备份

```bash
# 备份脚本
#!/bin/bash
DATE=$(date +%Y%m%d)
tar -czf /backup/hailan-$DATE.tar.gz /var/www/hailan
```

---

## 故障排除

### 问题 1：页面刷新 404

**原因**: SPA 路由未正确配置

**解决**:
- Nginx: 确保有 `try_files $uri /index.html`
- Vercel/Netlify: 配置重写规则

### 问题 2：资源加载失败

**原因**: 路径配置错误

**解决**:
```typescript
// vite.config.ts
export default defineConfig({
  base: '/', // 确保基础路径正确
});
```

### 问题 3：HTTPS 证书错误

**解决**: 使用 Let's Encrypt 获取免费证书

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d hailan.app -d www.hailan.app
```

### 问题 4：性能差

**检查清单**:
- ✅ 启用 Gzip 压缩
- ✅ 配置浏览器缓存
- ✅ 使用 CDN
- ✅ 优化图片
- ✅ 启用 HTTP/2

### 问题 5：构建失败

**常见原因**:
```bash
# 清除缓存
rm -rf node_modules dist
pnpm install
pnpm build

# 检查 Node 版本
node -v  # 应该 >= 18.0.0
```

---

## 环境变量

创建 `.env.production`:

```bash
# API 配置
VITE_API_URL=https://api.hailan.app
VITE_CDN_URL=https://cdn.hailan.app

# 功能开关
VITE_ENABLE_ANALYTICS=true
VITE_ENABLE_SENTRY=true

# 其他配置
VITE_APP_VERSION=1.0.0
```

---

## 安全检查清单

- ✅ **HTTPS**: 全站 HTTPS
- ✅ **CSP**: 内容安全策略
- ✅ **XSS**: 防止跨站脚本
- ✅ **CSRF**: CSRF 保护
- ✅ **依赖扫描**: `pnpm audit`
- ✅ **安全头**: X-Frame-Options、X-Content-Type-Options 等

---

## 持续集成/持续部署 (CI/CD)

### GitHub Actions 示例

创建 `.github/workflows/deploy.yml`:

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - uses: pnpm/action-setup@v2
        with:
          version: 8
      
      - uses: actions/setup-node@v3
        with:
          node-version: 18
          cache: 'pnpm'
      
      - name: Install dependencies
        run: pnpm install --frozen-lockfile
      
      - name: Run tests
        run: pnpm test
      
      - name: Build
        run: pnpm build
      
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}
          vercel-args: '--prod'
```

---

## 性能基准

部署后的目标性能指标：

| 指标 | 目标值 | 说明 |
|------|--------|------|
| 首屏加载 (FCP) | < 1.8s | 首次内容绘制 |
| 最大内容绘制 (LCP) | < 2.5s | 最大内容可见 |
| 首次输入延迟 (FID) | < 100ms | 交互响应时间 |
| 累积布局偏移 (CLS) | < 0.1 | 视觉稳定性 |
| Lighthouse 评分 | > 90 | 综合性能评分 |

---

## 支持和联系

如有部署问题，请联系：

- **邮箱**: devops@hailan.app
- **文档**: https://docs.hailan.app
- **GitHub Issues**: https://github.com/YYC-Cube/hailan-pro-prototype/issues

**文档最后更新**: 2026年3月2日

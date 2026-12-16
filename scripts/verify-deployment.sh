#!/bin/bash

# 海蓝 (HaiLan) - Figma Sites 部署验证脚本
# P4.1 - 部署前配置检查

set -e

echo "🔍 P4.1 部署配置验证"
echo "===================="
echo ""

# 颜色定义
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 检查计数
PASS=0
FAIL=0

# 检查函数
check() {
    local name="$1"
    local cmd="$2"
    
    if eval "$cmd" > /dev/null 2>&1; then
        echo -e "${GREEN}✓${NC} $name"
        ((PASS++))
        return 0
    else
        echo -e "${RED}✗${NC} $name"
        ((FAIL++))
        return 1
    fi
}

# 检查文件内容
check_content() {
    local name="$1"
    local file="$2"
    local pattern="$3"
    
    if grep -q "$pattern" "$file" 2>/dev/null; then
        echo -e "${GREEN}✓${NC} $name"
        ((PASS++))
        return 0
    else
        echo -e "${RED}✗${NC} $name"
        ((FAIL++))
        return 1
    fi
}

echo "📋 检查配置文件..."
echo ""

# 1. vite.config.ts 检查
echo "1️⃣ Vite 配置"
check_content "  base 使用相对路径" "vite.config.ts" "base: '\.\/'"
check_content "  manualChunks 配置存在" "vite.config.ts" "manualChunks:"
check_content "  terser 压缩配置" "vite.config.ts" "minify: 'terser'"
check_content "  移除 console.log" "vite.config.ts" "drop_console: true"
echo ""

# 2. index.html 检查
echo "2️⃣ HTML 配置"
check_content "  manifest 使用相对路径" "index.html" 'href="\./manifest.json"'
check_content "  main.tsx 使用相对路径" "index.html" 'src="\./src/main.tsx"'
check_content "  lang 设置为中文" "index.html" 'lang="zh-CN"'
check_content "  viewport meta 标签" "index.html" 'name="viewport"'
echo ""

# 3. manifest.json 检查
echo "3️⃣ PWA Manifest"
check_content "  start_url 使用相对路径" "public/manifest.json" '"start_url": "\.\/"'
check_content "  scope 使用相对路径" "public/manifest.json" '"scope": "\.\/"'
check_content "  图标使用相对路径" "public/manifest.json" '"src": "\./icons/'
echo ""

# 4. Service Worker 检查
echo "4️⃣ Service Worker"
check_content "  Figma Sites 检测" "src/lib/registerServiceWorker.ts" "figma.site"
check_content "  环境检测函数" "src/lib/registerServiceWorker.ts" "isServiceWorkerSupported"
check_content "  MIME 类型预检" "src/lib/registerServiceWorker.ts" "content-type"
echo ""

# 5. App.tsx 检查
echo "5️⃣ 应用配置"
check_content "  lazyNamed 函数" "src/app/App.tsx" "lazyNamed"
check_content "  错误处理" "src/app/App.tsx" "\.catch"
check_content "  RouteErrorBoundary" "src/app/App.tsx" "RouteErrorBoundary"
check_content "  Suspense 配置" "src/app/App.tsx" "Suspense"
echo ""

# 6. package.json 检查
echo "6️⃣ Package 配置"
check_content "  构建脚本" "package.json" '"build": "vite build"'
check_content "  pnpm overrides" "package.json" '"overrides":'
check_content "  React 版本锁定" "package.json" '"react": "18.2.0"'
echo ""

# 7. 文件存在性检查
echo "7️⃣ 必要文件"
check "  vite.config.ts 存在" "test -f vite.config.ts"
check "  index.html 存在" "test -f index.html"
check "  package.json 存在" "test -f package.json"
check "  tsconfig.json 存在" "test -f tsconfig.json"
check "  public/manifest.json 存在" "test -f public/manifest.json"
check "  public/sw.js 存在" "test -f public/sw.js"
echo ""

# 8. 文档检查
echo "8️⃣ 部署文档"
check "  DEPLOYMENT.md 存在" "test -f DEPLOYMENT.md"
check "  DEPLOYMENT_CHECKLIST.md 存在" "test -f DEPLOYMENT_CHECKLIST.md"
check "  P4_1 总结文档存在" "test -f P4_1_DEPLOYMENT_FIX_SUMMARY.md"
echo ""

# 9. 测试文件检查
echo "9️⃣ 测试配置"
check "  部署测试文件存在" "test -f src/__tests__/deployment.test.ts"
check_content "  部署测试内容" "src/__tests__/deployment.test.ts" "P4.1 Deployment Configuration"
echo ""

# 总结
echo "===================="
echo "📊 检查结果"
echo "===================="
echo ""
echo -e "${GREEN}通过: $PASS${NC}"
echo -e "${RED}失败: $FAIL${NC}"
echo ""

if [ $FAIL -eq 0 ]; then
    echo -e "${GREEN}✅ 所有检查通过!${NC}"
    echo ""
    echo "🚀 准备就绪,可以部署!"
    echo ""
    echo "部署步骤:"
    echo "1. 运行: pnpm run build"
    echo "2. 运行: pnpm run preview (可选,本地验证)"
    echo "3. 在 Figma Make 中点击 Share → Publish to Figma Sites"
    echo ""
    exit 0
else
    echo -e "${RED}❌ 发现 $FAIL 个问题${NC}"
    echo ""
    echo "请修复上述问题后重新运行此脚本。"
    echo "参考文档: DEPLOYMENT_CHECKLIST.md"
    echo ""
    exit 1
fi

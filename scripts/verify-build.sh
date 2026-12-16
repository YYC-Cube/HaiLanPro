#!/bin/bash

##############################################################################
# 🚀 海蓝 (HaiLan) 构建后验证脚本
#
# 用途: 验证 Vite 构建输出的完整性和正确性
# 使用: ./scripts/verify-build.sh
##############################################################################

set -e  # 遇到错误立即退出

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 计数器
PASSED=0
FAILED=0
WARNINGS=0

# 打印函数
print_header() {
    echo -e "\n${BLUE}========================================${NC}"
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}========================================${NC}\n"
}

print_check() {
    echo -e "${YELLOW}⏳ 检查: $1${NC}"
}

print_pass() {
    echo -e "${GREEN}✅ $1${NC}"
    ((PASSED++))
}

print_fail() {
    echo -e "${RED}❌ $1${NC}"
    ((FAILED++))
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
    ((WARNINGS++))
}

print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

##############################################################################
# 检查 dist 目录
##############################################################################
check_dist_exists() {
    print_check "dist 目录是否存在"
    
    if [ -d "dist" ]; then
        print_pass "dist 目录存在"
        return 0
    else
        print_fail "dist 目录不存在！请先运行: pnpm run build"
        exit 1
    fi
}

##############################################################################
# 检查关键文件
##############################################################################
check_critical_files() {
    print_header "检查关键文件"
    
    local files=(
        "dist/index.html"
        "dist/manifest.json"
        "dist/sw.js"
        "dist/offline.html"
    )
    
    for file in "${files[@]}"; do
        print_check "$file"
        if [ -f "$file" ]; then
            print_pass "$file 存在"
        else
            print_fail "$file 不存在"
        fi
    done
}

##############################################################################
# 检查 assets 目录结构
##############################################################################
check_assets_structure() {
    print_header "检查 assets 目录结构"
    
    print_check "assets/js 目录"
    if [ -d "dist/assets/js" ]; then
        print_pass "assets/js 目录存在"
        
        JS_COUNT=$(find dist/assets/js -name "*.js" | wc -l)
        print_info "JavaScript 文件数量: $JS_COUNT"
        
        if [ $JS_COUNT -gt 0 ]; then
            print_pass "找到 $JS_COUNT 个 JS 文件"
        else
            print_fail "没有找到 JS 文件"
        fi
    else
        print_fail "assets/js 目录不存在"
    fi
    
    print_check "assets/css 目录"
    if [ -d "dist/assets/css" ] || [ -d "dist/assets" ]; then
        CSS_COUNT=$(find dist/assets -name "*.css" 2>/dev/null | wc -l)
        print_info "CSS 文件数量: $CSS_COUNT"
        
        if [ $CSS_COUNT -gt 0 ]; then
            print_pass "找到 $CSS_COUNT 个 CSS 文件"
        else
            print_warning "没有找到 CSS 文件（可能在其他位置）"
        fi
    fi
}

##############################################################################
# 检查文件内容
##############################################################################
check_index_html() {
    print_header "检查 index.html 内容"
    
    if [ ! -f "dist/index.html" ]; then
        print_fail "index.html 不存在"
        return
    fi
    
    print_check "是否包含 root 元素"
    if grep -q 'id="root"' dist/index.html; then
        print_pass "包含 root 元素"
    else
        print_fail "缺少 root 元素"
    fi
    
    print_check "是否使用相对路径"
    if grep -q 'src="\./' dist/index.html || grep -q 'href="\./' dist/index.html; then
        print_pass "使用相对路径"
    else
        print_warning "可能使用了绝对路径"
    fi
    
    print_check "是否引用了 JS bundle"
    if grep -q '<script' dist/index.html; then
        print_pass "引用了 JavaScript"
    else
        print_fail "没有引用 JavaScript"
    fi
    
    print_check "是否引用了 CSS"
    if grep -q '<link.*\.css' dist/index.html; then
        print_pass "引用了 CSS"
    else
        print_warning "可能没有引用 CSS"
    fi
}

check_manifest() {
    print_header "检查 manifest.json"
    
    if [ ! -f "dist/manifest.json" ]; then
        print_fail "manifest.json 不存在"
        return
    fi
    
    print_check "manifest.json 是否有效"
    if command -v jq &> /dev/null; then
        if jq empty dist/manifest.json 2>/dev/null; then
            print_pass "manifest.json 格式正确"
            
            # 检查关键字段
            if jq -e '.name' dist/manifest.json > /dev/null; then
                NAME=$(jq -r '.name' dist/manifest.json)
                print_info "应用名称: $NAME"
            fi
            
            if jq -e '.start_url' dist/manifest.json > /dev/null; then
                START_URL=$(jq -r '.start_url' dist/manifest.json)
                print_info "启动 URL: $START_URL"
                
                if [ "$START_URL" = "./" ]; then
                    print_pass "使用相对路径启动 URL"
                else
                    print_warning "启动 URL 不是相对路径: $START_URL"
                fi
            fi
        else
            print_fail "manifest.json 格式错误"
        fi
    else
        print_warning "未安装 jq，跳过 JSON 验证"
    fi
}

check_service_worker() {
    print_header "检查 Service Worker"
    
    if [ ! -f "dist/sw.js" ]; then
        print_fail "sw.js 不存在"
        return
    fi
    
    print_check "Service Worker 内容"
    if grep -q "addEventListener('install'" dist/sw.js; then
        print_pass "包含 install 事件"
    else
        print_fail "缺少 install 事件"
    fi
    
    if grep -q "addEventListener('activate'" dist/sw.js; then
        print_pass "包含 activate 事件"
    else
        print_fail "缺少 activate 事件"
    fi
    
    if grep -q "addEventListener('fetch'" dist/sw.js; then
        print_pass "包含 fetch 事件"
    else
        print_fail "缺少 fetch 事件"
    fi
}

##############################################################################
# 检查文件大小
##############################################################################
check_bundle_sizes() {
    print_header "检查 Bundle 大小"
    
    if [ -d "dist/assets/js" ]; then
        print_info "JavaScript Bundle 大小:"
        
        # 找到最大的 JS 文件
        LARGEST_JS=$(find dist/assets/js -name "*.js" -exec du -h {} + | sort -h | tail -5)
        echo "$LARGEST_JS" | while read -r line; do
            SIZE=$(echo $line | awk '{print $1}')
            FILE=$(echo $line | awk '{print $2}')
            FILENAME=$(basename $FILE)
            
            print_info "  $FILENAME: $SIZE"
            
            # 检查是否有过大的文件（>1MB）
            SIZE_KB=$(du -k "$FILE" | cut -f1)
            if [ $SIZE_KB -gt 1024 ]; then
                print_warning "  文件 $FILENAME 超过 1MB"
            fi
        done
    fi
    
    # 总大小
    TOTAL_SIZE=$(du -sh dist | cut -f1)
    print_info "构建总大小: $TOTAL_SIZE"
}

##############################################################################
# 检查代码分割
##############################################################################
check_code_splitting() {
    print_header "检查代码分割"
    
    if [ -d "dist/assets/js" ]; then
        # 检查是否有 vendor chunks
        if ls dist/assets/js/vendor-react-*.js 1> /dev/null 2>&1; then
            print_pass "找到 vendor-react chunk"
        else
            print_warning "没有找到 vendor-react chunk"
        fi
        
        if ls dist/assets/js/vendor-ui-*.js 1> /dev/null 2>&1; then
            print_pass "找到 vendor-ui chunk"
        else
            print_warning "没有找到 vendor-ui chunk"
        fi
        
        if ls dist/assets/js/vendor-router-*.js 1> /dev/null 2>&1; then
            print_pass "找到 vendor-router chunk"
        else
            print_warning "没有找到 vendor-router chunk"
        fi
        
        if ls dist/assets/js/vendor-libs-*.js 1> /dev/null 2>&1; then
            print_pass "找到 vendor-libs chunk"
        else
            print_warning "没有找到 vendor-libs chunk"
        fi
    fi
}

##############################################################################
# 检查压缩
##############################################################################
check_minification() {
    print_header "检查代码压缩"
    
    if [ -f "dist/assets/js/index-"*.js ]; then
        MAIN_JS=$(ls dist/assets/js/index-*.js | head -1)
        
        print_check "JavaScript 是否已压缩"
        # 检查是否包含空格和换行（压缩后应该很少）
        LINES=$(wc -l < "$MAIN_JS")
        if [ $LINES -lt 10 ]; then
            print_pass "JavaScript 已压缩"
        else
            print_warning "JavaScript 可能未压缩（行数: $LINES）"
        fi
        
        # 检查是否移除了 console
        print_check "是否移除了 console.log"
        if grep -q 'console\.log' "$MAIN_JS"; then
            print_warning "仍然包含 console.log"
        else
            print_pass "已移除 console.log"
        fi
    fi
}

##############################################################################
# 检查相对路径
##############################################################################
check_relative_paths() {
    print_header "检查相对路径（Figma Sites）"
    
    print_check "index.html 中的路径"
    if grep -E '(src|href)="/[^/]' dist/index.html; then
        print_warning "index.html 包含绝对路径"
    else
        print_pass "index.html 使用相对路径"
    fi
    
    print_check "manifest.json 中的路径"
    if grep -q '"start_url": "./"' dist/manifest.json; then
        print_pass "manifest.json 使用相对路径"
    else
        print_warning "manifest.json 可能使用绝对路径"
    fi
}

##############################################################################
# 性能建议
##############################################################################
provide_recommendations() {
    print_header "性能优化建议"
    
    # 计算总大小
    TOTAL_SIZE_KB=$(du -sk dist | cut -f1)
    
    if [ $TOTAL_SIZE_KB -lt 1024 ]; then
        print_pass "构建大小很好 (<1MB)"
    elif [ $TOTAL_SIZE_KB -lt 5120 ]; then
        print_info "构建大小适中 (1-5MB)"
    else
        print_warning "构建大小较大 (>5MB)，考虑优化"
        echo "  💡 建议:"
        echo "    - 检查是否有未使用的依赖"
        echo "    - 确保图片已优化"
        echo "    - 考虑使用动态导入"
    fi
    
    # 检查是否有 sourcemap
    if find dist -name "*.map" | grep -q .; then
        print_warning "构建包含 sourcemap 文件"
        echo "  💡 建议: 生产环境应该移除 sourcemap"
    else
        print_pass "没有 sourcemap 文件（生产环境推荐）"
    fi
}

##############################################################################
# 部署检查
##############################################################################
deployment_checklist() {
    print_header "部署检查清单"
    
    echo "请确认以下事项:"
    echo ""
    echo "  [ ] 所有测试通过"
    echo "  [ ] 代码已提交到 Git"
    echo "  [ ] 版本号已更新"
    echo "  [ ] 环境变量已配置"
    echo "  [ ] API 端点已正确设置"
    echo "  [ ] Service Worker 缓存版本已更新"
    echo "  [ ] 已在本地预览: pnpm preview"
    echo "  [ ] 已在移动设备上测试"
    echo ""
}

##############################################################################
# 主函数
##############################################################################
main() {
    echo ""
    echo "🚀 海蓝 (HaiLan) 构建验证脚本"
    echo "================================"
    echo ""
    
    # 检查是否在项目根目录
    if [ ! -f "package.json" ]; then
        print_fail "请在项目根目录运行此脚本"
        exit 1
    fi
    
    # 执行所有检查
    check_dist_exists
    check_critical_files
    check_assets_structure
    check_index_html
    check_manifest
    check_service_worker
    check_bundle_sizes
    check_code_splitting
    check_minification
    check_relative_paths
    provide_recommendations
    deployment_checklist
    
    # 打印总结
    print_header "验证总结"
    
    TOTAL=$((PASSED + FAILED + WARNINGS))
    
    echo -e "✅ 通过: ${GREEN}$PASSED${NC}"
    echo -e "❌ 失败: ${RED}$FAILED${NC}"
    echo -e "⚠️  警告: ${YELLOW}$WARNINGS${NC}"
    echo -e "📊 总计: $TOTAL"
    echo ""
    
    if [ $FAILED -eq 0 ]; then
        echo -e "${GREEN}🎉 构建验证通过！应用已准备好部署。${NC}"
        echo ""
        echo "下一步:"
        echo "  1. 运行预览服务器: pnpm preview"
        echo "  2. 在浏览器中测试: http://localhost:4173"
        echo "  3. 部署到 Figma Sites"
        echo ""
        exit 0
    else
        echo -e "${RED}❌ 构建验证失败，请修复上述错误后重试。${NC}"
        echo ""
        exit 1
    fi
}

# 运行主函数
main "$@"

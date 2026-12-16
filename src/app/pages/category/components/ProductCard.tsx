import React, { useState } from "react";
import { Product, CATEGORIES } from "@/app/data/mockData";
import { Eye, EyeOff, Heart, Star, ShoppingBag, ArrowRight } from "lucide-react";
import { cn } from "@/app/components/design-system/utils";
import { Button } from "@/app/components/design-system/Button";
import { Link } from "@/app/components/router";
import { motion } from "framer-motion";

interface ProductCardProps {
  product: Product;
  privacyMode: boolean;
  viewMode?: "grid" | "list";
}

export function ProductCard({ product, privacyMode, viewMode = "grid" }: ProductCardProps) {
  const [isRevealed, setIsRevealed] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  // If privacy mode is off, it's always revealed.
  // If privacy mode is on, it's revealed only if user explicitly revealed it.
  const isBlurred = privacyMode && !isRevealed;
  
  // P2 阶段：优先使用核心字段，向后兼容
  const displayImage = product.images?.[0] || product.image;
  const displayTag = product.tags?.[0] || product.tag;

  const categoryName = CATEGORIES.find(c => c.id === product.category)?.name || "其他分类";

  // List 视图保持原样，Grid 视图采用单列大图设计
  if (viewMode === "list") {
    return (
      <motion.div
        layout
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="group relative bg-white rounded-xl overflow-hidden border border-neutral-100 hover:shadow-xl hover:shadow-brand-hailan-blue/10 transition-all duration-500 flex gap-4 p-3"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="relative w-28 h-28 rounded-lg overflow-hidden bg-neutral-100 shrink-0">
          <Link to={`/product/${product.id}`} className="block w-full h-full">
            <img
              src={displayImage}
              alt={product.name}
              className={cn(
                "w-full h-full object-cover transition-all duration-1000",
                isBlurred ? "blur-2xl scale-125" : "blur-0 scale-100",
                !isBlurred && isHovered ? "scale-110" : ""
              )}
            />
          </Link>
          
          {isBlurred && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-brand-navy/10 backdrop-blur-md z-10 p-2 text-center">
              <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-xl flex items-center justify-center mb-2">
                <EyeOff className="w-4 h-4 text-white" />
              </div>
              <Button 
                size="sm" 
                className="bg-white text-brand-hailan-blue hover:bg-neutral-100 font-bold px-3 rounded-full h-6 text-[9px]"
                onClick={(e) => {
                  e.preventDefault();
                  setIsRevealed(true);
                }}
              >
                点击查看
              </Button>
            </div>
          )}
        </div>

        <div className="flex flex-col flex-1 justify-between py-1 pr-1">
          <div>
            <Link to={`/product/${product.id}`} className="block group-hover:text-brand-hailan-blue transition-colors mb-1">
              <h3 className="font-bold text-brand-hailan-blue leading-tight line-clamp-2 text-base">
                {product.name}
              </h3>
            </Link>
            <p className="text-xs text-brand-hailan-blue mb-2 line-clamp-2 leading-relaxed">
              {product.description}
            </p>
            <div className="flex items-baseline gap-1">
              <span className="text-base font-bold text-brand-hailan-blue">
                ¥{product.price.toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  // Grid 视图 - 单列大图设计（参考图片）
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="group relative bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* 大图容器 - 参考设计 */}
      <div className="relative aspect-[4/5] md:aspect-square overflow-hidden bg-neutral-100">
        <Link to={`/product/${product.id}`} className="block w-full h-full">
          <img
            src={displayImage}
            alt={product.name}
            className={cn(
              "w-full h-full object-cover transition-all duration-1000",
              isBlurred ? "blur-2xl scale-125" : "blur-0 scale-100",
              !isBlurred && isHovered ? "scale-105" : ""
            )}
          />
        </Link>
        
        {/* 隐私遮罩 */}
        {isBlurred && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-brand-navy/10 backdrop-blur-md z-10">
            <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-xl flex items-center justify-center mb-3">
              <EyeOff className="w-6 h-6 text-white" />
            </div>
            <span className="text-white text-xs font-bold tracking-widest uppercase mb-4">隐私保护</span>
            <Button 
              size="sm" 
              className="bg-white text-brand-hailan-blue hover:bg-neutral-100 font-bold px-6 rounded-full"
              onClick={(e) => {
                e.preventDefault();
                setIsRevealed(true);
              }}
            >
              点击查看
            </Button>
          </div>
        )}

        {/* 左上角标签 - 参考设计 */}
        <div className="absolute top-3 left-3 z-20">
          {displayTag && (
            <span className="px-3 py-1 text-xs font-bold bg-white/90 backdrop-blur-sm text-neutral-900 rounded-full shadow-sm">
              {displayTag}
            </span>
          )}
        </div>

        {/* 右上角 Badges */}
        <div className="absolute top-3 right-3 z-20 flex flex-col gap-1.5">
          {product.isNew && (
            <span className="px-2 py-1 text-[10px] font-bold bg-brand-coral text-white rounded-lg shadow-sm">
              NEW
            </span>
          )}
          {product.isSmart && (
            <span className="px-2 py-1 text-[10px] font-bold bg-brand-hailan-blue text-white rounded-lg shadow-sm">
              SMART
            </span>
          )}
        </div>

        {/* 收藏按钮 - 桌面端 */}
        <div className="hidden md:block absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity z-20">
          <Button 
            variant="ghost" 
            size="icon" 
            className="rounded-full w-9 h-9 shadow-lg bg-white/90 hover:bg-white text-brand-hailan-blue/60 hover:text-brand-coral"
            aria-label="收藏"
          >
            <Heart className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* 底部信息区 - 精简设计 */}
      <div className="p-4">
        {/* 标题和评分 */}
        <div className="flex items-start justify-between mb-2">
          <Link to={`/product/${product.id}`} className="block flex-1 group-hover:text-brand-hailan-blue transition-colors">
            <h3 className="font-bold text-neutral-900 leading-snug line-clamp-2 text-sm md:text-base">
              {product.name}
            </h3>
          </Link>
          <div className="flex items-center gap-1 ml-2">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span className="text-xs font-bold text-neutral-900">{product.rating}</span>
          </div>
        </div>

        {/* 价格和隐私包装 */}
        <div className="flex items-center justify-between">
          <div className="flex items-baseline gap-1.5">
            <span className="text-lg md:text-xl font-bold text-brand-hailan-blue">
              ¥{product.price.toLocaleString()}
            </span>
            {product.originalPrice && (
              <span className="text-xs text-neutral-400 line-through">
                ¥{product.originalPrice.toLocaleString()}
              </span>
            )}
          </div>
          
          {/* 隐私包装标签 - 参考设计 */}
          <div className="flex items-center gap-1 text-xs text-neutral-400">
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
            </svg>
            <span>隐私包装</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
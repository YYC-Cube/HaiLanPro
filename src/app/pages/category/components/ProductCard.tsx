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

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn(
        "group relative bg-white rounded-xl md:rounded-2xl overflow-hidden border border-neutral-100 hover:shadow-xl hover:shadow-brand-hailan-blue/10 transition-all duration-500",
        "active:scale-[0.98] touch-manipulation", 
        viewMode === "list" ? "flex gap-4 md:gap-6 p-3 md:p-4" : "flex flex-col h-full"
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Image Container */}
      <div className={cn(
        "relative overflow-hidden bg-neutral-100 shrink-0",
        viewMode === "list" ? "w-28 h-28 md:w-40 md:h-40 rounded-lg md:rounded-xl" : "aspect-[3/4]"
      )}>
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
        
        {/* Privacy Overlay */}
        {isBlurred && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-brand-navy/10 backdrop-blur-md z-10 p-2 text-center">
            <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-white/20 backdrop-blur-xl flex items-center justify-center mb-2">
               <EyeOff className="w-4 h-4 md:w-5 md:h-5 text-white" />
            </div>
            <span className="text-white text-[9px] md:text-xs font-bold tracking-widest uppercase mb-2 md:mb-4">隐私保护</span>
            <Button 
              size="sm" 
              className="bg-white text-brand-hailan-blue hover:bg-neutral-100 font-bold px-3 md:px-6 rounded-full h-6 md:h-8 text-[9px] md:text-[10px]"
              onClick={(e) => {
                e.preventDefault();
                setIsRevealed(true);
              }}
            >
              点击查看
            </Button>
          </div>
        )}

        {/* Floating Actions - 桌面端显示 */}
        <div className="hidden md:flex absolute top-3 right-3 flex-col gap-2 z-20 translate-x-12 group-hover:translate-x-0 transition-transform duration-500">
           <Button 
             variant="ghost" 
             size="icon" 
             className="rounded-full w-9 h-9 shadow-lg bg-white/90 hover:bg-white text-brand-hailan-blue/60 hover:text-brand-coral active:scale-90 transition-all"
             aria-label="收藏"
           >
             <Heart className="w-4 h-4" />
           </Button>
        </div>
        
        {/* Badges */}
        <div className="absolute top-2 left-2 md:top-3 md:left-3 z-20 flex flex-col gap-1">
          {product.isNew && (
            <span className="px-1.5 py-0.5 md:px-2.5 md:py-1 text-[9px] md:text-[10px] font-bold tracking-tight bg-brand-coral text-white rounded-md md:rounded-lg shadow-sm">
              NEW
            </span>
          )}
          {product.isSmart && (
            <span className="px-1.5 py-0.5 md:px-2.5 md:py-1 text-[9px] md:text-[10px] font-bold tracking-tight bg-brand-hailan-blue text-white rounded-md md:rounded-lg shadow-sm">
              SMART
            </span>
          )}
        </div>
      </div>

      {/* Content Area */}
      <div className={cn(
        "flex flex-col flex-1",
        viewMode === "list" ? "justify-between py-1 pr-1 md:py-2 md:pr-2" : "p-3 md:p-5"
      )}>
        <div>
          <div className="flex items-center justify-between mb-1.5 md:mb-3">
            <span className="text-[9px] md:text-[10px] text-brand-hailan-blue uppercase font-bold tracking-widest">
              {categoryName}
            </span>
            <div className="flex items-center gap-0.5 md:gap-1">
              <Star className="w-2.5 h-2.5 md:w-3 md:h-3 fill-amber-400 text-amber-400" />
              <span className="text-[10px] md:text-xs font-bold text-brand-hailan-blue">{product.rating}</span>
            </div>
          </div>

          <Link to={`/product/${product.id}`} className="block group-hover:text-brand-hailan-blue transition-colors mb-1 md:mb-2">
            <h3 className={cn("font-bold text-brand-hailan-blue leading-tight line-clamp-2", viewMode === "list" ? "text-base md:text-xl" : "text-sm md:text-lg")}>
              {product.name}
            </h3>
          </Link>
          
          {viewMode === "list" && (
            <p className="text-xs md:text-sm text-brand-hailan-blue mb-2 md:mb-4 line-clamp-2 md:line-clamp-3 leading-relaxed">
              {product.description}
            </p>
          )}

          <div className="flex items-baseline gap-1 md:gap-2 mt-auto">
            <span className="text-base md:text-xl font-bold text-brand-hailan-blue">
              ¥{product.price.toLocaleString()}
            </span>
            {product.originalPrice && (
              <span className="text-[10px] md:text-xs text-brand-hailan-blue/50 line-through">
                ¥{product.originalPrice.toLocaleString()}
              </span>
            )}
          </div>
        </div>

        {/* CTA Section */}
        <div className={cn(
          "mt-3 md:mt-6 flex items-center gap-1.5 md:gap-2",
          viewMode === "list" ? "justify-start" : "justify-between"
        )}>
           <Button className="flex-1 bg-brand-hailan-blue hover:bg-brand-hailan-blue/90 text-white rounded-lg md:rounded-xl h-8 md:h-10 font-bold text-xs md:text-sm transition-all active:scale-95 group/btn shadow-lg shadow-brand-hailan-blue/10">
             <ShoppingBag className="w-3 h-3 md:w-4 md:h-4 mr-1 md:mr-2" />
             加入购物车
           </Button>
           
           {viewMode === "grid" && (
             <Link to={`/product/${product.id}`}>
               <Button variant="ghost" size="icon" className="rounded-lg md:rounded-xl h-8 w-8 md:h-10 md:w-10 text-brand-hailan-blue/60 hover:text-brand-hailan-blue hover:bg-brand-hailan-blue/5 border border-neutral-100">
                 <ArrowRight className="w-3 h-3 md:w-4 md:h-4" />
               </Button>
             </Link>
           )}

           {viewMode === "list" && (
             <Link to={`/product/${product.id}`}>
               <Button variant="outline" className="rounded-lg md:rounded-xl h-8 md:h-10 font-bold text-xs md:text-sm border-neutral-200 text-brand-hailan-blue">
                 查看详情
               </Button>
             </Link>
           )}
        </div>
      </div>
    </motion.div>
  );
}
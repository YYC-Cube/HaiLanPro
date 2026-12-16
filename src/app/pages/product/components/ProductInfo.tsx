import React from "react";
import { Product } from "@/types";
import { Badge } from "@/app/components/ui/badge";
import { Sparkles, ShieldCheck, Droplets, Wind, Battery, Smartphone, Tag } from "lucide-react";
import { motion } from "framer-motion";
import { GlassCard } from "@/app/components/design-system/GlassCard";
import { useNavigate } from "react-router";

interface ProductInfoProps {
  product: Product;
}

export function ProductInfo({ product }: ProductInfoProps) {
  const navigate = useNavigate();
  // Mock match score based on "User Profile"
  const matchScore = 94;

  // 使用 tags[] 字段（P2 规范化字段）
  const displayTags = product.tags || (product.tag ? [product.tag] : []);

  const getFeatureIcon = (feature: string) => {
    const f = feature.toLowerCase();
    if (f.includes("app")) return <Smartphone className="w-4 h-4" />;
    if (f.includes("水") || f.includes("water")) return <Droplets className="w-4 h-4" />;
    if (f.includes("静音") || f.includes("quiet")) return <Wind className="w-4 h-4" />;
    if (f.includes("电") || f.includes("battery") || f.includes("续航")) return <Battery className="w-4 h-4" />;
    return <Sparkles className="w-4 h-4" />;
  };

  const handleTagClick = (tag: string) => {
    // 导航到分类页面并传递标签筛选参数
    navigate(`/category?tag=${encodeURIComponent(tag)}`);
  };

  return (
    <GlassCard className="p-6 md:p-8 space-y-6 border-white/60 bg-white/60 backdrop-blur-md" hoverEffect={false}>
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-4">
            <h1 className="text-3xl md:text-4xl font-bold text-neutral-900 tracking-tight leading-tight">
              {product.name}
            </h1>
            {product.isNew && (
              <Badge className="bg-emerald-500 hover:bg-emerald-600 border-none px-3 py-1 text-sm shadow-md shadow-emerald-500/20">
                New
              </Badge>
            )}
        </div>
        <p className="text-neutral-600 text-lg leading-relaxed font-light">{product.description}</p>
      </div>

      {/* 多标签展示 - P3 新功能 */}
      {displayTags.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-semibold text-neutral-900 flex items-center gap-2 text-xs uppercase tracking-wider text-neutral-400">
            <Tag className="w-3.5 h-3.5" />
            标签分类
          </h3>
          <div className="flex flex-wrap gap-2">
            {displayTags.map((tag, index) => (
              <motion.button
                key={index}
                onClick={() => handleTagClick(tag)}
                className="px-3 py-1.5 bg-gradient-to-r from-[#1A365D]/5 to-[#1A365D]/10 hover:from-[#1A365D]/10 hover:to-[#1A365D]/20 border border-[#1A365D]/20 rounded-full text-sm font-medium text-[#1A365D] transition-all hover:shadow-md hover:scale-105 active:scale-95 cursor-pointer"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.95 }}
              >
                #{tag}
              </motion.button>
            ))}
          </div>
        </div>
      )}

      {/* Match Score */}
      <div className="bg-white/50 rounded-2xl p-4 flex items-center gap-5 border border-white/60 shadow-sm">
        <div className="relative w-14 h-14 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                <path className="text-neutral-200" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="2.5" />
                <motion.path 
                    className="text-brand-deep-blue" 
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" 
                    fill="none" 
                    stroke="currentColor" 
                    strokeWidth="2.5" 
                    strokeDasharray={`${matchScore}, 100`}
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.5, ease: "easeOut", delay: 0.5 }}
                />
            </svg>
            <span className="absolute text-sm font-bold text-brand-deep-blue">{matchScore}%</span>
        </div>
        <div>
            <div className="font-bold text-neutral-900">Perfect Match</div>
            <div className="text-sm text-neutral-500">Based on your wellness profile</div>
        </div>
      </div>

      <div className="h-px bg-neutral-200/50" />

      {/* Key Features */}
      <div className="space-y-4">
        <h3 className="font-semibold text-neutral-900 flex items-center gap-2 text-sm uppercase tracking-wider">
            <Sparkles className="w-4 h-4 text-brand-gold" />
            Key Highlights
        </h3>
        <div className="grid grid-cols-2 gap-3">
            {product.features?.map((feature, i) => (
                <div key={i} className="flex items-center gap-2.5 text-sm text-neutral-700 bg-white/50 border border-white/60 rounded-xl p-3 shadow-sm">
                    <span className="text-brand-deep-blue">{getFeatureIcon(feature)}</span>
                    <span className="font-medium">{feature}</span>
                </div>
            ))}
        </div>
      </div>

      {/* Material Safety */}
      {product.material && product.material.length > 0 && (
          <div className="bg-blue-50/50 rounded-xl p-4 border border-blue-100/50">
              <h4 className="flex items-center gap-2 text-sm font-bold text-brand-deep-blue mb-2">
                  <ShieldCheck className="w-4 h-4" />
                  Body-Safe Materials
              </h4>
              <p className="text-sm text-neutral-600 leading-relaxed">
                  Crafted from premium {product.material.join(" & ")}.
                  {product.material.some(m => m.toLowerCase().includes("silicone") || m.toLowerCase().includes("硅胶")) && " Non-porous, hypoallergenic, and easy to clean."}
              </p>
          </div>
      )}

      {/* 兼容性信息 - P3 新功能 */}
      {product.compatibility && product.compatibility.length > 0 && (
        <div className="bg-purple-50/50 rounded-xl p-4 border border-purple-100/50">
          <h4 className="flex items-center gap-2 text-sm font-bold text-purple-700 mb-2">
            <Smartphone className="w-4 h-4" />
            设备兼容性
          </h4>
          <div className="flex flex-wrap gap-2">
            {product.compatibility.map((device, i) => (
              <Badge key={i} variant="secondary" className="bg-white text-purple-700 border-purple-200">
                {device}
              </Badge>
            ))}
          </div>
        </div>
      )}
    </GlassCard>
  );
}
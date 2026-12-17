import React, { useState } from "react";
import { Product } from "@/types";
import { motion, AnimatePresence } from "framer-motion";
import { Eye, EyeOff, Share2, Heart, ShieldCheck, Box, ZoomIn, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { Badge } from "@/app/components/ui/badge";
import SliderModule from "react-slick";

const Slider = ((SliderModule as any).default ?? SliderModule) as typeof SliderModule;

// Custom Minimal Slick Styles to avoid binary asset processing errors
const SlickStyles = () => (
  <style>{`
    .slick-slider { position: relative; display: block; box-sizing: border-box; -webkit-user-select: none; -moz-user-select: none; -ms-user-select: none; user-select: none; -webkit-touch-callout: none; -khtml-user-select: none; -ms-touch-action: pan-y; touch-action: pan-y; -webkit-tap-highlight-color: transparent; }
    .slick-list { position: relative; display: block; overflow: hidden; margin: 0; padding: 0; }
    .slick-list:focus { outline: none; }
    .slick-list.dragging { cursor: pointer; cursor: hand; }
    .slick-slider .slick-track, .slick-slider .slick-list { -webkit-transform: translate3d(0, 0, 0); -moz-transform: translate3d(0, 0, 0); -ms-transform: translate3d(0, 0, 0); -o-transform: translate3d(0, 0, 0); transform: translate3d(0, 0, 0); }
    .slick-track { position: relative; top: 0; left: 0; display: block; margin-left: auto; margin-right: auto; }
    .slick-track:before, .slick-track:after { display: table; content: ''; }
    .slick-track:after { clear: both; }
    .slick-loading .slick-track { visibility: hidden; }
    .slick-slide { display: none; float: left; height: 100%; min-height: 1px; }
    [dir='rtl'] .slick-slide { float: right; }
    .slick-slide img { display: block; }
    .slick-slide.slick-loading img { display: none; }
    .slick-slide.dragging img { pointer-events: none; }
    .slick-initialized .slick-slide { display: block; }
    .slick-loading .slick-slide { visibility: hidden; }
    .slick-vertical .slick-slide { display: block; height: auto; border: 1px solid transparent; }
    .slick-arrow.slick-hidden { display: none; }
    
    /* Dots Styling */
    .slick-dots { position: absolute; bottom: 20px; display: block; width: 100%; padding: 0; margin: 0; list-style: none; text-align: center; z-index: 30; }
    .slick-dots li { position: relative; display: inline-block; width: 8px; height: 8px; margin: 0 4px; padding: 0; cursor: pointer; }
    .slick-dots li button { font-size: 0; line-height: 0; display: block; width: 8px; height: 8px; padding: 5px; cursor: pointer; color: transparent; border: 0; outline: none; background: transparent; }
    .slick-dots li button:before { position: absolute; top: 0; left: 0; width: 8px; height: 8px; content: ''; background: white; opacity: 0.3; border-radius: 50%; transition: all 0.3s ease; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
    .slick-dots li.slick-active button:before { opacity: 1; transform: scale(1.2); background: #0056b3; }
  `}</style>
);

interface ProductGalleryProps {
  product: Product;
}

export function ProductGallery({ product }: ProductGalleryProps) {
  const [isPrivacyMaskOn, setIsPrivacyMaskOn] = useState(true);
  const [isLiked, setIsLiked] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);

  // 使用 images[] 字段（P2 规范化字段）
  const displayImages = product.images || [product.image];

  const sliderSettings = {
    dots: true,
    infinite: displayImages.length > 1,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    arrows: false,
    autoplay: false,
    beforeChange: (current: number, next: number) => setCurrentSlide(next),
  };

  const handlePrevSlide = () => {
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1);
    }
  };

  const handleNextSlide = () => {
    if (currentSlide < displayImages.length - 1) {
      setCurrentSlide(currentSlide + 1);
    }
  };

  return (
    <div className="relative bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100">
      <SlickStyles />
      {/* Privacy Toggle & Badges Overlay */}
      <div className="absolute top-4 left-4 z-20 flex flex-col gap-2">
         <Badge variant="secondary" className="bg-white/90 backdrop-blur text-[#1A365D] border-slate-200 shadow-sm gap-1.5 px-3 py-1.5">
           <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
           <span className="text-xs font-medium">隐私保护</span>
         </Badge>
         {product.material && product.material.length > 0 && (
           <Badge variant="secondary" className="bg-white/90 backdrop-blur text-[#1A365D] border-slate-200 shadow-sm gap-1.5 px-3 py-1.5">
             <Box className="w-3.5 h-3.5 text-blue-500" />
             <span className="text-xs font-medium">{product.material[0]}</span>
           </Badge>
         )}
         {product.isNew && (
           <Badge variant="secondary" className="bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0 shadow-sm px-3 py-1.5">
             <span className="text-xs font-medium">新品</span>
           </Badge>
         )}
      </div>

      <div className="absolute top-4 right-4 z-20 flex gap-2">
        <Button
          size="icon"
          variant="secondary"
          className="rounded-full bg-white/90 backdrop-blur hover:bg-white shadow-sm"
          onClick={() => setIsPrivacyMaskOn(!isPrivacyMaskOn)}
        >
          {isPrivacyMaskOn ? <EyeOff className="w-4 h-4 text-slate-600" /> : <Eye className="w-4 h-4 text-slate-600" />}
        </Button>
        <Button
          size="icon"
          variant="secondary"
          className="rounded-full bg-white/90 backdrop-blur hover:bg-white shadow-sm"
          onClick={() => setIsLiked(!isLiked)}
        >
          <Heart className={`w-4 h-4 ${isLiked ? "fill-rose-500 text-rose-500" : "text-slate-600"}`} />
        </Button>
        <Button
          size="icon"
          variant="secondary"
          className="rounded-full bg-white/90 backdrop-blur hover:bg-white shadow-sm"
          onClick={() => setIsZoomed(!isZoomed)}
        >
          <ZoomIn className="w-4 h-4 text-slate-600" />
        </Button>
        <Button
          size="icon"
          variant="secondary"
          className="rounded-full bg-white/90 backdrop-blur hover:bg-white shadow-sm"
        >
          <Share2 className="w-4 h-4 text-slate-600" />
        </Button>
      </div>

      {/* Main Image Area */}
      <div className="relative aspect-[4/3] md:aspect-square bg-slate-50">
        <Slider {...sliderSettings} className="h-full">
          {displayImages.map((img, index) => (
            <div key={index} className="relative h-full outline-none">
              <div className="relative w-full h-full flex items-center justify-center bg-slate-50 overflow-hidden">
                <motion.img 
                  src={img} 
                  alt={`${product.name} 视图 ${index + 1}`}
                  className={`w-full h-full object-cover transition-transform duration-300 ${isZoomed ? 'scale-150 cursor-zoom-out' : 'cursor-zoom-in'}`}
                  animate={{ filter: isPrivacyMaskOn ? "blur(20px)" : "blur(0px)" }}
                  transition={{ duration: 0.4 }}
                  onClick={() => setIsZoomed(!isZoomed)}
                />
              </div>
            </div>
          ))}
        </Slider>

        {/* 左右箭头导航（仅在多图片时显示） */}
        {displayImages.length > 1 && (
          <>
            <button
              onClick={handlePrevSlide}
              disabled={currentSlide === 0}
              className="absolute left-4 top-1/2 -translate-y-1/2 z-30 bg-white/90 backdrop-blur rounded-full p-2 shadow-lg hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              <ChevronLeft className="w-5 h-5 text-slate-700" />
            </button>
            <button
              onClick={handleNextSlide}
              disabled={currentSlide === displayImages.length - 1}
              className="absolute right-4 top-1/2 -translate-y-1/2 z-30 bg-white/90 backdrop-blur rounded-full p-2 shadow-lg hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              <ChevronRight className="w-5 h-5 text-slate-700" />
            </button>
          </>
        )}
      </div>

      {/* 缩略图导航栏 */}
      {displayImages.length > 1 && (
        <div className="p-4 bg-white border-t border-slate-100">
          <div className="flex gap-2 overflow-x-auto scrollbar-hide">
            {displayImages.map((img, index) => (
              <button
                key={index}
                onClick={() => setCurrentSlide(index)}
                className={`relative flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${
                  currentSlide === index
                    ? 'border-[#1A365D] ring-2 ring-[#1A365D]/20'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <img
                  src={img}
                  alt={`缩略图 ${index + 1}`}
                  className="w-full h-full object-cover"
                />
                {currentSlide === index && (
                  <div className="absolute inset-0 bg-[#1A365D]/10" />
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 图片计数器 */}
      <div className="absolute bottom-6 right-6 z-20 bg-black/60 backdrop-blur text-white text-xs px-3 py-1.5 rounded-full font-medium">
        {currentSlide + 1} / {displayImages.length}
      </div>

      {/* AR Trigger (Bottom Center of Image) */}
      {product.arEnabled && (
         <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20">
           <Button className="bg-[#1A365D]/90 backdrop-blur hover:bg-[#1A365D] text-white rounded-full shadow-lg gap-2 pl-3 pr-4">
             <Box className="w-4 h-4" />
             3D 预览
           </Button>
         </div>
      )}
    </div>
  );
}
/**
 * P3 阶段 - 图片懒加载组件
 * 优化性能，提升用户体验
 */

import React, { useEffect, useRef, useState } from 'react';
import { cn } from '@/app/components/design-system/utils';

interface LazyImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  placeholderSrc?: string;
  className?: string;
  onLoad?: () => void;
  onError?: () => void;
}

export function LazyImage({ 
  src, 
  alt, 
  placeholderSrc, 
  className, 
  onLoad,
  onError,
  ...props 
}: LazyImageProps) {
  const [imageSrc, setImageSrc] = useState(placeholderSrc || '');
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    let observer: IntersectionObserver;
    let didCancel = false;

    if (imgRef.current && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        entries => {
          entries.forEach(entry => {
            // 当图片进入视口
            if (
              !didCancel &&
              (entry.intersectionRatio > 0 || entry.isIntersecting)
            ) {
              setImageSrc(src);
              observer.unobserve(imgRef.current!);
            }
          });
        },
        {
          threshold: 0.01,
          rootMargin: '75px'
        }
      );
      observer.observe(imgRef.current);
    } else {
      // Fallback - 不支持 IntersectionObserver
      setImageSrc(src);
    }

    return () => {
      didCancel = true;
      if (observer && observer.disconnect) {
        observer.disconnect();
      }
    };
  }, [src]);

  const handleLoad = () => {
    setImageLoaded(true);
    onLoad?.();
  };

  const handleError = () => {
    setImageError(true);
    onError?.();
  };

  return (
    <div className={cn("relative overflow-hidden", className)}>
      {/* 占位符或模糊背景 */}
      {!imageLoaded && !imageError && (
        <div className="absolute inset-0 bg-neutral-100 animate-pulse" />
      )}
      
      {/* 主图片 */}
      <img
        ref={imgRef}
        src={imageSrc}
        alt={alt}
        onLoad={handleLoad}
        onError={handleError}
        className={cn(
          "w-full h-full object-cover transition-opacity duration-300",
          imageLoaded ? "opacity-100" : "opacity-0"
        )}
        loading="lazy"
        {...props}
      />

      {/* 错误提示 */}
      {imageError && (
        <div className="absolute inset-0 flex items-center justify-center bg-neutral-50">
          <div className="text-center text-neutral-400">
            <svg className="w-12 h-12 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p className="text-xs">图片加载失败</p>
          </div>
        </div>
      )}
    </div>
  );
}

// 带预加载的版本 - 预加载下一张图片
export function PreloadLazyImage({
  src,
  nextSrc,
  ...props
}: LazyImageProps & { nextSrc?: string }) {
  useEffect(() => {
    if (nextSrc) {
      const img = new Image();
      img.src = nextSrc;
    }
  }, [nextSrc]);

  return <LazyImage src={src} {...props} />;
}

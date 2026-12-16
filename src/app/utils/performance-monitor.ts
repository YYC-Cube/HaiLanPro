/**
 * P4 阶段 - 性能监控工具
 * 监控应用性能指标，提供实时分析
 */

export interface PerformanceMetrics {
  // 页面加载性能
  loadTime: number; // 总加载时间
  domReady: number; // DOM 就绪时间
  firstPaint: number; // 首次绘制时间
  firstContentfulPaint: number; // 首次内容绘制时间
  largestContentfulPaint: number; // 最大内容绘制时间
  
  // 交互性能
  firstInputDelay?: number; // 首次输入延迟
  totalBlockingTime?: number; // 总阻塞时间
  
  // 资源加载
  resourceCount: number; // 资源数量
  totalResourceSize: number; // 总资源大小
  
  // 用户体验
  cumulativeLayoutShift?: number; // 累积布局偏移
}

class PerformanceMonitor {
  private metrics: PerformanceMetrics;
  private observers: PerformanceObserver[] = [];

  constructor() {
    this.metrics = {
      loadTime: 0,
      domReady: 0,
      firstPaint: 0,
      firstContentfulPaint: 0,
      largestContentfulPaint: 0,
      resourceCount: 0,
      totalResourceSize: 0,
    };

    this.init();
  }

  private init() {
    if (typeof window === 'undefined') return;

    // 页面加载完成后收集性能数据
    if (document.readyState === 'complete') {
      this.collectMetrics();
    } else {
      window.addEventListener('load', () => {
        // 延迟收集，确保所有指标都已就绪
        setTimeout(() => this.collectMetrics(), 0);
      });
    }

    // 监听性能条目
    this.observePerformance();
  }

  private collectMetrics() {
    try {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      
      if (navigation) {
        this.metrics.loadTime = navigation.loadEventEnd - navigation.fetchStart;
        this.metrics.domReady = navigation.domContentLoadedEventEnd - navigation.fetchStart;
      }

      // 收集 Paint Timing
      const paintEntries = performance.getEntriesByType('paint');
      paintEntries.forEach(entry => {
        if (entry.name === 'first-paint') {
          this.metrics.firstPaint = entry.startTime;
        } else if (entry.name === 'first-contentful-paint') {
          this.metrics.firstContentfulPaint = entry.startTime;
        }
      });

      // 收集资源信息
      const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
      this.metrics.resourceCount = resources.length;
      this.metrics.totalResourceSize = resources.reduce(
        (sum, resource) => sum + (resource.transferSize || 0),
        0
      );

      console.log('📊 性能指标收集完成:', this.metrics);
    } catch (error) {
      console.error('性能指标收集失败:', error);
    }
  }

  private observePerformance() {
    if (typeof PerformanceObserver === 'undefined') return;

    try {
      // 观察 LCP (Largest Contentful Paint)
      const lcpObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const lastEntry = entries[entries.length - 1] as any;
        if (lastEntry) {
          this.metrics.largestContentfulPaint = lastEntry.startTime;
        }
      });
      lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
      this.observers.push(lcpObserver);

      // 观察 FID (First Input Delay)
      const fidObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach((entry: any) => {
          this.metrics.firstInputDelay = entry.processingStart - entry.startTime;
        });
      });
      fidObserver.observe({ entryTypes: ['first-input'] });
      this.observers.push(fidObserver);

      // 观察 CLS (Cumulative Layout Shift)
      const clsObserver = new PerformanceObserver((list) => {
        let clsScore = 0;
        list.getEntries().forEach((entry: any) => {
          if (!entry.hadRecentInput) {
            clsScore += entry.value;
          }
        });
        this.metrics.cumulativeLayoutShift = clsScore;
      });
      clsObserver.observe({ entryTypes: ['layout-shift'] });
      this.observers.push(clsObserver);
    } catch (error) {
      console.error('性能观察器初始化失败:', error);
    }
  }

  /**
   * 获取当前性能指标
   */
  public getMetrics(): PerformanceMetrics {
    return { ...this.metrics };
  }

  /**
   * 记录自定义性能标记
   */
  public mark(name: string) {
    try {
      performance.mark(name);
    } catch (error) {
      console.error('性能标记失败:', error);
    }
  }

  /**
   * 测量两个标记之间的时间
   */
  public measure(name: string, startMark: string, endMark: string) {
    try {
      performance.measure(name, startMark, endMark);
      const measure = performance.getEntriesByName(name)[0];
      console.log(`⏱️ ${name}: ${measure.duration.toFixed(2)}ms`);
      return measure.duration;
    } catch (error) {
      console.error('性能测量失败:', error);
      return 0;
    }
  }

  /**
   * 获取性能评分（0-100）
   */
  public getScore(): number {
    const { loadTime, firstContentfulPaint, largestContentfulPaint } = this.metrics;

    // 简单的评分算法
    let score = 100;

    // 加载时间评分 (目标 < 3s)
    if (loadTime > 3000) {
      score -= Math.min(30, (loadTime - 3000) / 100);
    }

    // FCP 评分 (目标 < 1.8s)
    if (firstContentfulPaint > 1800) {
      score -= Math.min(20, (firstContentfulPaint - 1800) / 100);
    }

    // LCP 评分 (目标 < 2.5s)
    if (largestContentfulPaint > 2500) {
      score -= Math.min(30, (largestContentfulPaint - 2500) / 100);
    }

    return Math.max(0, Math.round(score));
  }

  /**
   * 生成性能报告
   */
  public getReport(): string {
    const metrics = this.getMetrics();
    const score = this.getScore();

    return `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📊 海蓝应用性能报告
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

总体评分: ${score}/100 ${this.getScoreEmoji(score)}

页面加载性能:
  • 总加载时间: ${(metrics.loadTime / 1000).toFixed(2)}s
  • DOM 就绪: ${(metrics.domReady / 1000).toFixed(2)}s
  • 首次绘制 (FP): ${(metrics.firstPaint / 1000).toFixed(2)}s
  • 首次内容绘制 (FCP): ${(metrics.firstContentfulPaint / 1000).toFixed(2)}s
  • 最大内容绘制 (LCP): ${(metrics.largestContentfulPaint / 1000).toFixed(2)}s

资源加载:
  • 资源数量: ${metrics.resourceCount} 个
  • 总大小: ${(metrics.totalResourceSize / 1024 / 1024).toFixed(2)} MB

${metrics.firstInputDelay ? `交互性能:\n  • 首次输入延迟 (FID): ${metrics.firstInputDelay.toFixed(2)}ms` : ''}
${metrics.cumulativeLayoutShift ? `  • 累积布局偏移 (CLS): ${metrics.cumulativeLayoutShift.toFixed(3)}` : ''}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    `.trim();
  }

  private getScoreEmoji(score: number): string {
    if (score >= 90) return '🎉 优秀';
    if (score >= 70) return '👍 良好';
    if (score >= 50) return '⚠️ 一般';
    return '❌ 需要改进';
  }

  /**
   * 清理观察器
   */
  public destroy() {
    this.observers.forEach(observer => observer.disconnect());
    this.observers = [];
  }
}

// 导出单例
export const performanceMonitor = new PerformanceMonitor();

// 开发环境下在控制台显示性能报告
if (import.meta.env.DEV) {
  window.addEventListener('load', () => {
    setTimeout(() => {
      console.log(performanceMonitor.getReport());
    }, 2000);
  });
}

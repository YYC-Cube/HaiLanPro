/**
 * P4 阶段 - 错误追踪系统
 * 捕获和记录应用错误，提供详细的错误上下文
 */

export interface ErrorLog {
  id: string;
  timestamp: number;
  message: string;
  stack?: string;
  type: 'error' | 'warning' | 'unhandledRejection' | 'reactError';
  url: string;
  userAgent: string;
  context?: Record<string, any>;
}

class ErrorTracker {
  private errors: ErrorLog[] = [];
  private maxErrors = 50; // 最多保存 50 个错误
  private listeners: Array<(error: ErrorLog) => void> = [];

  constructor() {
    this.init();
  }

  private init() {
    if (typeof window === 'undefined') return;

    // 捕获全局错误
    window.addEventListener('error', (event) => {
      this.logError({
        message: event.message,
        stack: event.error?.stack,
        type: 'error',
        context: {
          filename: event.filename,
          lineno: event.lineno,
          colno: event.colno,
        },
      });
    });

    // 捕获未处理的 Promise 错误
    window.addEventListener('unhandledrejection', (event) => {
      this.logError({
        message: event.reason?.message || String(event.reason),
        stack: event.reason?.stack,
        type: 'unhandledRejection',
        context: {
          promise: event.promise,
        },
      });
    });

    // 开发环境下在控制台显示错误
    if (import.meta.env.DEV) {
      this.onError((error) => {
        console.group(`🚨 错误追踪: ${error.type}`);
        console.error('消息:', error.message);
        if (error.stack) console.error('堆栈:', error.stack);
        if (error.context) console.log('上下文:', error.context);
        console.groupEnd();
      });
    }
  }

  /**
   * 记录错误
   */
  private logError(options: {
    message: string;
    stack?: string;
    type: ErrorLog['type'];
    context?: Record<string, any>;
  }) {
    const error: ErrorLog = {
      id: this.generateId(),
      timestamp: Date.now(),
      message: options.message,
      stack: options.stack,
      type: options.type,
      url: window.location.href,
      userAgent: navigator.userAgent,
      context: options.context,
    };

    // 添加到错误列表
    this.errors.push(error);

    // 限制错误数量
    if (this.errors.length > this.maxErrors) {
      this.errors.shift();
    }

    // 通知监听器
    this.listeners.forEach(listener => listener(error));

    return error;
  }

  /**
   * 手动记录错误
   */
  public captureError(error: Error, context?: Record<string, any>) {
    return this.logError({
      message: error.message,
      stack: error.stack,
      type: 'error',
      context,
    });
  }

  /**
   * 记录警告
   */
  public captureWarning(message: string, context?: Record<string, any>) {
    return this.logError({
      message,
      type: 'warning',
      context,
    });
  }

  /**
   * 记录 React 错误
   */
  public captureReactError(error: Error, errorInfo: { componentStack: string }) {
    return this.logError({
      message: error.message,
      stack: error.stack,
      type: 'reactError',
      context: {
        componentStack: errorInfo.componentStack,
      },
    });
  }

  /**
   * 获取所有错误
   */
  public getErrors(): ErrorLog[] {
    return [...this.errors];
  }

  /**
   * 获取错误统计
   */
  public getStats() {
    const typeCount: Record<string, number> = {};
    this.errors.forEach(error => {
      typeCount[error.type] = (typeCount[error.type] || 0) + 1;
    });

    return {
      total: this.errors.length,
      byType: typeCount,
      latest: this.errors[this.errors.length - 1],
    };
  }

  /**
   * 清除所有错误
   */
  public clear() {
    this.errors = [];
  }

  /**
   * 添加错误监听器
   */
  public onError(listener: (error: ErrorLog) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  /**
   * 生成错误报告
   */
  public getReport(): string {
    const stats = this.getStats();
    const recentErrors = this.errors.slice(-5);

    return `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🚨 海蓝应用错误报告
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

总计: ${stats.total} 个错误

错误类型统计:
${Object.entries(stats.byType)
  .map(([type, count]) => `  • ${type}: ${count} 个`)
  .join('\n')}

最近 5 个错误:
${recentErrors.map((error, index) => `
  ${index + 1}. [${error.type}] ${new Date(error.timestamp).toLocaleString()}
     消息: ${error.message}
     ${error.stack ? `堆栈: ${error.stack.split('\n')[0]}` : ''}
`).join('\n')}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    `.trim();
  }

  /**
   * 导出错误日志（JSON 格式）
   */
  public exportErrors(): string {
    return JSON.stringify(this.errors, null, 2);
  }

  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}

// 导出单例
export const errorTracker = new ErrorTracker();

// React Error Boundary 辅助函数
export function withErrorBoundary<P extends object>(
  Component: React.ComponentType<P>,
  fallback?: React.ComponentType<{ error: Error; resetError: () => void }>
) {
  return class ErrorBoundary extends React.Component<
    P,
    { hasError: boolean; error: Error | null }
  > {
    constructor(props: P) {
      super(props);
      this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error: Error) {
      return { hasError: true, error };
    }

    componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
      errorTracker.captureReactError(error, errorInfo);
    }

    resetError = () => {
      this.setState({ hasError: false, error: null });
    };

    render() {
      if (this.state.hasError && this.state.error) {
        if (fallback) {
          const FallbackComponent = fallback;
          return <FallbackComponent error={this.state.error} resetError={this.resetError} />;
        }
        return (
          <div style={{ padding: '20px', textAlign: 'center' }}>
            <h2>出错了</h2>
            <p>{this.state.error.message}</p>
            <button onClick={this.resetError}>重试</button>
          </div>
        );
      }

      return <Component {...this.props} />;
    }
  };
}

// 开发环境下添加错误报告命令
if (import.meta.env.DEV && typeof window !== 'undefined') {
  (window as any).__showErrorReport = () => {
    console.log(errorTracker.getReport());
  };
  (window as any).__clearErrors = () => {
    errorTracker.clear();
    console.log('✅ 错误日志已清除');
  };
  (window as any).__exportErrors = () => {
    console.log(errorTracker.exportErrors());
  };
  
  console.log(`
💡 错误追踪命令：
  • __showErrorReport() - 显示错误报告
  • __clearErrors() - 清除错误日志
  • __exportErrors() - 导出错误日志
  `);
}

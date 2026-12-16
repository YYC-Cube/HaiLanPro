/**
 * P4 阶段 - 可访问性增强工具
 * 提供 ARIA 标签、键盘导航和无障碍功能支持
 */

import React, { useEffect } from 'react';

/**
 * 可访问性上下文
 */
export interface A11yContextValue {
  // 键盘导航
  keyboardNavigationEnabled: boolean;
  enableKeyboardNavigation: () => void;
  disableKeyboardNavigation: () => void;
  
  // 屏幕阅读器
  announceMessage: (message: string, priority?: 'polite' | 'assertive') => void;
  
  // 焦点管理
  focusElement: (selector: string) => void;
  trapFocus: (containerSelector: string) => () => void;
}

const A11yContext = React.createContext<A11yContextValue | null>(null);

/**
 * 可访问性提供者
 */
export function A11yProvider({ children }: { children: React.ReactNode }) {
  const [keyboardNavigationEnabled, setKeyboardNavigationEnabled] = React.useState(false);

  useEffect(() => {
    // 检测键盘使用
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Tab') {
        setKeyboardNavigationEnabled(true);
        document.body.classList.add('keyboard-navigation');
      }
    };

    // 检测鼠标使用
    const handleMouseDown = () => {
      setKeyboardNavigationEnabled(false);
      document.body.classList.remove('keyboard-navigation');
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('mousedown', handleMouseDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('mousedown', handleMouseDown);
    };
  }, []);

  const announceMessage = (message: string, priority: 'polite' | 'assertive' = 'polite') => {
    const announcer = document.getElementById('a11y-announcer');
    if (announcer) {
      announcer.setAttribute('aria-live', priority);
      announcer.textContent = message;
      setTimeout(() => {
        announcer.textContent = '';
      }, 1000);
    }
  };

  const focusElement = (selector: string) => {
    const element = document.querySelector<HTMLElement>(selector);
    if (element) {
      element.focus();
    }
  };

  const trapFocus = (containerSelector: string) => {
    const container = document.querySelector<HTMLElement>(containerSelector);
    if (!container) return () => {};

    const focusableElements = container.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;

      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          e.preventDefault();
          lastElement.focus();
        }
      } else {
        if (document.activeElement === lastElement) {
          e.preventDefault();
          firstElement.focus();
        }
      }
    };

    container.addEventListener('keydown', handleKeyDown);

    return () => {
      container.removeEventListener('keydown', handleKeyDown);
    };
  };

  const value: A11yContextValue = {
    keyboardNavigationEnabled,
    enableKeyboardNavigation: () => setKeyboardNavigationEnabled(true),
    disableKeyboardNavigation: () => setKeyboardNavigationEnabled(false),
    announceMessage,
    focusElement,
    trapFocus,
  };

  return (
    <A11yContext.Provider value={value}>
      {children}
      {/* 屏幕阅读器公告区域 */}
      <div
        id="a11y-announcer"
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      />
    </A11yContext.Provider>
  );
}

/**
 * 使用可访问性上下文
 */
export function useA11y() {
  const context = React.useContext(A11yContext);
  if (!context) {
    throw new Error('useA11y must be used within A11yProvider');
  }
  return context;
}

/**
 * Skip to Content 链接组件
 */
export function SkipToContent() {
  return (
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-brand-deep-blue focus:text-white focus:rounded-lg focus:shadow-lg"
    >
      跳转到主内容
    </a>
  );
}

/**
 * 键盘快捷键提示组件
 */
export function KeyboardShortcuts() {
  const [isOpen, setIsOpen] = React.useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl/Cmd + / 显示快捷键
      if ((e.ctrlKey || e.metaKey) && e.key === '/') {
        e.preventDefault();
        setIsOpen(prev => !prev);
      }
      // ESC 关闭
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
      onClick={() => setIsOpen(false)}
    >
      <div
        className="bg-white rounded-2xl p-8 max-w-2xl w-full mx-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-labelledby="shortcuts-title"
        aria-modal="true"
      >
        <h2 id="shortcuts-title" className="text-2xl font-bold mb-6 text-neutral-900">
          键盘快捷键
        </h2>
        
        <div className="space-y-4">
          <ShortcutItem keys={['Ctrl', '/']} description="显示/隐藏快捷键" />
          <ShortcutItem keys={['Tab']} description="切换焦点" />
          <ShortcutItem keys={['Shift', 'Tab']} description="反向切换焦点" />
          <ShortcutItem keys={['Enter']} description="激活/选择" />
          <ShortcutItem keys={['Space']} description="激活按钮/勾选框" />
          <ShortcutItem keys={['Esc']} description="关闭弹窗/取消操作" />
          <ShortcutItem keys={['↑', '↓']} description="在列表中导航" />
          <ShortcutItem keys={['Home']} description="跳转到开始" />
          <ShortcutItem keys={['End']} description="跳转到结束" />
        </div>

        <button
          onClick={() => setIsOpen(false)}
          className="mt-6 w-full py-3 bg-brand-deep-blue text-white rounded-xl font-bold hover:bg-brand-deep-blue/90 transition-colors"
        >
          关闭
        </button>
      </div>
    </div>
  );
}

function ShortcutItem({ keys, description }: { keys: string[]; description: string }) {
  return (
    <div className="flex items-center justify-between py-2">
      <div className="flex gap-2">
        {keys.map((key, index) => (
          <React.Fragment key={index}>
            {index > 0 && <span className="text-neutral-400">+</span>}
            <kbd className="px-3 py-1.5 bg-neutral-100 border border-neutral-300 rounded-lg text-sm font-mono font-bold text-neutral-700">
              {key}
            </kbd>
          </React.Fragment>
        ))}
      </div>
      <span className="text-neutral-600">{description}</span>
    </div>
  );
}

/**
 * ARIA 标签辅助函数
 */
export const ariaLabels = {
  // 导航
  mainNavigation: '主导航',
  breadcrumb: '面包屑导航',
  pagination: '分页导航',
  
  // 内容区域
  mainContent: '主要内容',
  complementary: '补充内容',
  search: '搜索',
  
  // 表单
  required: '必填项',
  optional: '可选项',
  invalid: '输入无效',
  
  // 操作
  close: '关闭',
  open: '打开',
  expand: '展开',
  collapse: '收起',
  next: '下一个',
  previous: '上一个',
  
  // 状态
  loading: '加载中',
  success: '成功',
  error: '错误',
  warning: '警告',
};

/**
 * 焦点可见性样式
 */
export const focusStyles = {
  ring: 'focus:outline-none focus:ring-2 focus:ring-brand-deep-blue focus:ring-offset-2',
  visible: 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep-blue focus-visible:ring-offset-2',
};

/**
 * 检查可访问性问题
 */
export function checkA11y() {
  const issues: string[] = [];

  // 检查图片 alt 属性
  const images = document.querySelectorAll('img:not([alt])');
  if (images.length > 0) {
    issues.push(`发现 ${images.length} 个没有 alt 属性的图片`);
  }

  // 检查按钮文本
  const buttons = document.querySelectorAll('button:not([aria-label]):empty');
  if (buttons.length > 0) {
    issues.push(`发现 ${buttons.length} 个没有文本或 aria-label 的按钮`);
  }

  // 检查表单标签
  const inputs = document.querySelectorAll('input:not([aria-label]):not([id])');
  if (inputs.length > 0) {
    issues.push(`发现 ${inputs.length} 个没有标签的输入框`);
  }

  // 检查标题层级
  const headings = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6'));
  let lastLevel = 0;
  headings.forEach((heading) => {
    const level = parseInt(heading.tagName[1]);
    if (level - lastLevel > 1) {
      issues.push(`标题层级跳跃: ${heading.textContent}`);
    }
    lastLevel = level;
  });

  return {
    hasIssues: issues.length > 0,
    issues,
    report: issues.length > 0
      ? `发现 ${issues.length} 个可访问性问题:\n${issues.map((issue, i) => `${i + 1}. ${issue}`).join('\n')}`
      : '✅ 未发现明显的可访问性问题',
  };
}

// 开发环境下添加检查命令
if (import.meta.env.DEV && typeof window !== 'undefined') {
  (window as any).__checkA11y = () => {
    const result = checkA11y();
    console.log(result.report);
    return result;
  };
  
  console.log('💡 可访问性检查命令: __checkA11y()');
}

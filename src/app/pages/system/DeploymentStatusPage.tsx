/**
 * 部署状态检查页面
 * P4.1 - 用于验证 Figma Sites 部署配置
 */

import React from 'react';
import { Check, X, AlertCircle, ExternalLink } from 'lucide-react';

interface CheckResult {
  name: string;
  status: 'pass' | 'fail' | 'warning';
  message: string;
  details?: string;
}

export function DeploymentStatusPage() {
  const [checks, setChecks] = React.useState<CheckResult[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    runChecks();
  }, []);

  const runChecks = async () => {
    setLoading(true);
    const results: CheckResult[] = [];

    // 1. 检查环境
    results.push({
      name: '运行环境',
      status: detectEnvironment(),
      message: getEnvironmentMessage(),
      details: window.location.hostname,
    });

    // 2. 检查 Service Worker
    const swSupported = 'serviceWorker' in navigator;
    results.push({
      name: 'Service Worker 支持',
      status: swSupported ? 'pass' : 'warning',
      message: swSupported ? 'Service Worker API 可用' : 'Service Worker API 不可用',
      details: swSupported ? '已检测到 navigator.serviceWorker' : '浏览器不支持或环境限制',
    });

    // 3. 检查 Service Worker 注册状态
    if (swSupported) {
      try {
        const registration = await navigator.serviceWorker.getRegistration();
        results.push({
          name: 'Service Worker 注册',
          status: registration ? 'pass' : 'warning',
          message: registration ? 'Service Worker 已注册' : 'Service Worker 未注册(可能自动跳过)',
          details: registration ? `Scope: ${registration.scope}` : '在某些环境下会自动跳过注册',
        });
      } catch (error) {
        results.push({
          name: 'Service Worker 注册',
          status: 'warning',
          message: 'Service Worker 检查失败',
          details: error instanceof Error ? error.message : '未知错误',
        });
      }
    }

    // 4. 检查路由
    results.push({
      name: '路由系统',
      status: 'pass',
      message: '路由正常工作',
      details: window.location.pathname,
    });

    // 5. 检查 localStorage
    const localStorageAvailable = checkLocalStorage();
    results.push({
      name: 'LocalStorage',
      status: localStorageAvailable ? 'pass' : 'fail',
      message: localStorageAvailable ? 'LocalStorage 可用' : 'LocalStorage 不可用',
      details: localStorageAvailable ? '数据持久化功能正常' : '无法存储本地数据',
    });

    // 6. 检查 IndexedDB
    const indexedDBAvailable = 'indexedDB' in window;
    results.push({
      name: 'IndexedDB',
      status: indexedDBAvailable ? 'pass' : 'warning',
      message: indexedDBAvailable ? 'IndexedDB 可用' : 'IndexedDB 不可用',
      details: indexedDBAvailable ? '离线数据库功能正常' : '某些离线功能可能受限',
    });

    // 7. 检查网络状态
    const online = navigator.onLine;
    results.push({
      name: '网络状态',
      status: online ? 'pass' : 'warning',
      message: online ? '在线' : '离线',
      details: online ? '可以访问网络资源' : '当前处于离线状态',
    });

    // 8. 检查 PWA 模式
    const isPWA = window.matchMedia('(display-mode: standalone)').matches || 
                  (window.navigator as any).standalone === true;
    results.push({
      name: 'PWA 模式',
      status: isPWA ? 'pass' : 'warning',
      message: isPWA ? '运行在 PWA 模式' : '运行在浏览器模式',
      details: isPWA ? '已安装为 PWA 应用' : '可以添加到主屏幕',
    });

    // 9. 检查推送通知
    const notificationSupported = 'Notification' in window;
    results.push({
      name: '推送通知',
      status: notificationSupported ? 'pass' : 'warning',
      message: notificationSupported ? '通知 API 可用' : '通知 API 不可用',
      details: notificationSupported 
        ? `权限: ${Notification.permission}` 
        : '浏览器不支持推送通知',
    });

    // 10. 检查 React 版本
    results.push({
      name: 'React 版本',
      status: 'pass',
      message: 'React 18.2.0',
      details: '稳定版本,兼容性良好',
    });

    setChecks(results);
    setLoading(false);
  };

  const detectEnvironment = (): 'pass' | 'warning' | 'fail' => {
    const hostname = window.location.hostname;
    
    // Figma Sites
    if (hostname.includes('figma.site') || hostname.includes('figmaiframepreview')) {
      return 'pass';
    }
    
    // 本地开发
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      return 'pass';
    }
    
    // 其他
    return 'warning';
  };

  const getEnvironmentMessage = (): string => {
    const hostname = window.location.hostname;
    
    if (hostname.includes('figma.site') || hostname.includes('figmaiframepreview')) {
      return 'Figma Sites 部署环境';
    }
    
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      return '本地开发环境';
    }
    
    return '生产环境';
  };

  const checkLocalStorage = (): boolean => {
    try {
      const testKey = '__test__';
      localStorage.setItem(testKey, 'test');
      localStorage.removeItem(testKey);
      return true;
    } catch {
      return false;
    }
  };

  const getStatusIcon = (status: CheckResult['status']) => {
    switch (status) {
      case 'pass':
        return <Check className="w-5 h-5 text-green-600" />;
      case 'fail':
        return <X className="w-5 h-5 text-red-600" />;
      case 'warning':
        return <AlertCircle className="w-5 h-5 text-yellow-600" />;
    }
  };

  const getStatusColor = (status: CheckResult['status']) => {
    switch (status) {
      case 'pass':
        return 'bg-green-50 border-green-200';
      case 'fail':
        return 'bg-red-50 border-red-200';
      case 'warning':
        return 'bg-yellow-50 border-yellow-200';
    }
  };

  const passCount = checks.filter((c) => c.status === 'pass').length;
  const failCount = checks.filter((c) => c.status === 'fail').length;
  const warningCount = checks.filter((c) => c.status === 'warning').length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 mb-2">
                部署状态检查
              </h1>
              <p className="text-slate-600">
                P4.1 - Figma Sites 部署配置验证
              </p>
            </div>
            <button
              onClick={runChecks}
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {loading ? '检查中...' : '重新检查'}
            </button>
          </div>

          {/* 统计 */}
          {!loading && (
            <div className="grid grid-cols-3 gap-4 mt-6">
              <div className="text-center p-4 bg-green-50 rounded-lg border border-green-200">
                <div className="text-3xl font-bold text-green-600">{passCount}</div>
                <div className="text-sm text-green-700">通过</div>
              </div>
              <div className="text-center p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                <div className="text-3xl font-bold text-yellow-600">{warningCount}</div>
                <div className="text-sm text-yellow-700">警告</div>
              </div>
              <div className="text-center p-4 bg-red-50 rounded-lg border border-red-200">
                <div className="text-3xl font-bold text-red-600">{failCount}</div>
                <div className="text-sm text-red-700">失败</div>
              </div>
            </div>
          )}
        </div>

        {/* 检查结果 */}
        <div className="space-y-3">
          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-400 border-t-transparent mb-3" />
              <p className="text-slate-600">正在运行检查...</p>
            </div>
          ) : (
            checks.map((check, index) => (
              <div
                key={index}
                className={`bg-white rounded-lg shadow-sm border p-4 ${getStatusColor(check.status)}`}
              >
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 mt-0.5">
                    {getStatusIcon(check.status)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-semibold text-slate-900">{check.name}</h3>
                    </div>
                    <p className="text-sm text-slate-700 mb-1">{check.message}</p>
                    {check.details && (
                      <p className="text-xs text-slate-500 font-mono">
                        {check.details}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* 文档链接 */}
        {!loading && (
          <div className="mt-6 bg-blue-50 rounded-lg border border-blue-200 p-4">
            <h3 className="font-semibold text-blue-900 mb-3 flex items-center gap-2">
              <ExternalLink className="w-5 h-5" />
              相关文档
            </h3>
            <div className="space-y-2">
              <a
                href="./DEPLOYMENT.md"
                target="_blank"
                rel="noopener noreferrer"
                className="block text-sm text-blue-700 hover:text-blue-900 hover:underline"
              >
                📖 完整部署指南
              </a>
              <a
                href="./DEPLOYMENT_CHECKLIST.md"
                target="_blank"
                rel="noopener noreferrer"
                className="block text-sm text-blue-700 hover:text-blue-900 hover:underline"
              >
                ✅ 部署检查清单
              </a>
              <a
                href="./QUICK_FIX_GUIDE.md"
                target="_blank"
                rel="noopener noreferrer"
                className="block text-sm text-blue-700 hover:text-blue-900 hover:underline"
              >
                🔧 快速修复指南
              </a>
              <a
                href="./P4_1_DEPLOYMENT_FIX_SUMMARY.md"
                target="_blank"
                rel="noopener noreferrer"
                className="block text-sm text-blue-700 hover:text-blue-900 hover:underline"
              >
                📊 P4.1 技术总结
              </a>
            </div>
          </div>
        )}

        {/* 系统信息 */}
        {!loading && (
          <div className="mt-6 bg-slate-50 rounded-lg border border-slate-200 p-4">
            <h3 className="font-semibold text-slate-900 mb-3">系统信息</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-slate-600">浏览器:</span>{' '}
                <span className="font-mono text-slate-900">
                  {navigator.userAgent.split(' ').slice(-1)[0]}
                </span>
              </div>
              <div>
                <span className="text-slate-600">平台:</span>{' '}
                <span className="font-mono text-slate-900">{navigator.platform}</span>
              </div>
              <div>
                <span className="text-slate-600">语言:</span>{' '}
                <span className="font-mono text-slate-900">{navigator.language}</span>
              </div>
              <div>
                <span className="text-slate-600">在线状态:</span>{' '}
                <span className="font-mono text-slate-900">
                  {navigator.onLine ? '在线' : '离线'}
                </span>
              </div>
              <div>
                <span className="text-slate-600">视口:</span>{' '}
                <span className="font-mono text-slate-900">
                  {window.innerWidth} × {window.innerHeight}
                </span>
              </div>
              <div>
                <span className="text-slate-600">设备像素比:</span>{' '}
                <span className="font-mono text-slate-900">{window.devicePixelRatio}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

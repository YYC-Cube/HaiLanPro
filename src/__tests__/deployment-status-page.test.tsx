import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { DeploymentStatusPage } from '@/app/pages/system/DeploymentStatusPage';

/**
 * P4.1 部署状态页面测试
 */

describe('DeploymentStatusPage', () => {
  it('should render deployment status page', () => {
    render(<DeploymentStatusPage />);
    
    expect(screen.getByText('部署状态检查')).toBeInTheDocument();
    expect(screen.getByText(/P4.1/)).toBeInTheDocument();
  });

  it('should show loading state initially', () => {
    render(<DeploymentStatusPage />);
    
    expect(screen.getByText('正在运行检查...')).toBeInTheDocument();
  });

  it('should display check results after loading', async () => {
    render(<DeploymentStatusPage />);
    
    await waitFor(() => {
      expect(screen.queryByText('正在运行检查...')).not.toBeInTheDocument();
    }, { timeout: 3000 });
    
    // Should show statistics
    expect(screen.getByText('通过')).toBeInTheDocument();
    expect(screen.getByText('警告')).toBeInTheDocument();
    expect(screen.getByText('失败')).toBeInTheDocument();
  });

  it('should display environment check', async () => {
    render(<DeploymentStatusPage />);
    
    await waitFor(() => {
      expect(screen.getByText('运行环境')).toBeInTheDocument();
    }, { timeout: 3000 });
  });

  it('should display service worker check', async () => {
    render(<DeploymentStatusPage />);
    
    await waitFor(() => {
      expect(screen.getByText(/Service Worker/)).toBeInTheDocument();
    }, { timeout: 3000 });
  });

  it('should have documentation links', async () => {
    render(<DeploymentStatusPage />);
    
    await waitFor(() => {
      expect(screen.getByText('相关文档')).toBeInTheDocument();
    }, { timeout: 3000 });
    
    // Check for documentation links
    const links = screen.getAllByRole('link');
    expect(links.length).toBeGreaterThan(0);
  });

  it('should display system information', async () => {
    render(<DeploymentStatusPage />);
    
    await waitFor(() => {
      expect(screen.getByText('系统信息')).toBeInTheDocument();
    }, { timeout: 3000 });
    
    // Should show browser and platform info
    expect(screen.getByText(/浏览器:/)).toBeInTheDocument();
    expect(screen.getByText(/平台:/)).toBeInTheDocument();
  });

  it('should allow re-running checks', async () => {
    render(<DeploymentStatusPage />);
    
    await waitFor(() => {
      const button = screen.getByRole('button', { name: /重新检查/ });
      expect(button).toBeInTheDocument();
      expect(button).not.toBeDisabled();
    }, { timeout: 3000 });
  });

  it('should detect Figma Sites environment correctly', async () => {
    // Mock Figma Sites hostname
    Object.defineProperty(window, 'location', {
      value: {
        hostname: 'test.figma.site',
        pathname: '/',
      },
      writable: true,
    });

    render(<DeploymentStatusPage />);
    
    await waitFor(() => {
      expect(screen.getByText(/Figma Sites/)).toBeInTheDocument();
    }, { timeout: 3000 });
  });

  it('should detect localhost environment correctly', async () => {
    // Mock localhost
    Object.defineProperty(window, 'location', {
      value: {
        hostname: 'localhost',
        pathname: '/',
      },
      writable: true,
    });

    render(<DeploymentStatusPage />);
    
    await waitFor(() => {
      expect(screen.getByText(/本地开发/)).toBeInTheDocument();
    }, { timeout: 3000 });
  });

  it('should check localStorage availability', async () => {
    render(<DeploymentStatusPage />);
    
    await waitFor(() => {
      expect(screen.getByText('LocalStorage')).toBeInTheDocument();
    }, { timeout: 3000 });
  });

  it('should check IndexedDB availability', async () => {
    render(<DeploymentStatusPage />);
    
    await waitFor(() => {
      expect(screen.getByText('IndexedDB')).toBeInTheDocument();
    }, { timeout: 3000 });
  });

  it('should check network status', async () => {
    render(<DeploymentStatusPage />);
    
    await waitFor(() => {
      expect(screen.getByText('网络状态')).toBeInTheDocument();
    }, { timeout: 3000 });
  });

  it('should check PWA mode', async () => {
    render(<DeploymentStatusPage />);
    
    await waitFor(() => {
      expect(screen.getByText('PWA 模式')).toBeInTheDocument();
    }, { timeout: 3000 });
  });

  it('should display React version', async () => {
    render(<DeploymentStatusPage />);
    
    await waitFor(() => {
      expect(screen.getByText(/React 18.2.0/)).toBeInTheDocument();
    }, { timeout: 3000 });
  });

  it('should show correct status icons', async () => {
    render(<DeploymentStatusPage />);
    
    await waitFor(() => {
      // Should have check icons, warning icons, or error icons
      const icons = document.querySelectorAll('svg');
      expect(icons.length).toBeGreaterThan(0);
    }, { timeout: 3000 });
  });

  it('should handle Service Worker registration check', async () => {
    // Mock Service Worker
    Object.defineProperty(navigator, 'serviceWorker', {
      value: {
        getRegistration: vi.fn().mockResolvedValue(null),
      },
      writable: true,
    });

    render(<DeploymentStatusPage />);
    
    await waitFor(() => {
      expect(screen.getByText(/Service Worker 注册/)).toBeInTheDocument();
    }, { timeout: 3000 });
  });

  it('should display browser information', async () => {
    render(<DeploymentStatusPage />);
    
    await waitFor(() => {
      expect(screen.getByText(/视口:/)).toBeInTheDocument();
      expect(screen.getByText(/设备像素比:/)).toBeInTheDocument();
    }, { timeout: 3000 });
  });

  it('should have proper color coding for statuses', async () => {
    render(<DeploymentStatusPage />);
    
    await waitFor(() => {
      // Should have colored status boxes
      const statusBoxes = document.querySelectorAll('[class*="bg-green"], [class*="bg-yellow"], [class*="bg-red"]');
      expect(statusBoxes.length).toBeGreaterThan(0);
    }, { timeout: 3000 });
  });
});

describe('DeploymentStatusPage - Environment Detection', () => {
  it('should detect Figma iframe preview', async () => {
    Object.defineProperty(window, 'location', {
      value: {
        hostname: 'figmaiframepreview.com',
        pathname: '/',
      },
      writable: true,
    });

    render(<DeploymentStatusPage />);
    
    await waitFor(() => {
      expect(screen.getByText(/Figma/)).toBeInTheDocument();
    }, { timeout: 3000 });
  });

  it('should handle missing Service Worker gracefully', async () => {
    // Mock no Service Worker support
    const originalSW = navigator.serviceWorker;
    Object.defineProperty(navigator, 'serviceWorker', {
      value: undefined,
      writable: true,
    });

    render(<DeploymentStatusPage />);
    
    await waitFor(() => {
      expect(screen.getByText('部署状态检查')).toBeInTheDocument();
    }, { timeout: 3000 });

    // Restore
    Object.defineProperty(navigator, 'serviceWorker', {
      value: originalSW,
      writable: true,
    });
  });
});

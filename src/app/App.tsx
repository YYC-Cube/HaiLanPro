import * as React from "react";
import { Routes, Route, Navigate, useNavigate } from "react-router";
import { CustomRouter } from "@/app/components/routing/CustomRouter";
import { CartProvider } from "@/app/context/CartContext";
import { UserProvider, useUser } from "@/app/context/UserContext";
import { PrivacyProvider, usePrivacy } from "@/app/context/PrivacyContext";
import { PaymentProvider } from "@/app/context/PaymentContext";
import { Toaster } from "@/app/components/ui/sonner";
import { ErrorBoundary } from "@/app/components/ErrorBoundary";
import { BrandSplash } from "@/app/components/BrandSplash";
import { InstallPrompt } from "@/app/components/pwa/InstallPrompt";
import { UpdatePrompt } from "@/app/components/pwa/UpdatePrompt";
import { registerServiceWorker } from "@/lib/registerServiceWorker";
import { toast } from "sonner";
import { SkeletonStyles } from "@/app/components/design-system/Skeleton";
import { GlobalAIAssistant } from "@/app/components/ai/GlobalAIAssistant";
import { OfflinePushBanner } from "@/app/components/pwa/OfflinePushBanner";
import { CamouflageScreen } from "@/app/components/privacy/CamouflageScreen";

// ─── Lazy page loading ──────────────────────────────────────────────────────
// All page components are lazy-loaded to:
//   1. Isolate module failures — a broken page won't crash the entire app
//   2. Reduce initial bundle size — pages load on-demand
//   3. Enable per-route error boundaries via Suspense + ErrorBoundary
//
// Pattern: React.lazy() requires a default export. Since our pages use named
// exports, we map them: .then(m => ({ default: m.PageName }))
// ─────────────────────────────────────────────────────────────────────────────

const lazyNamed = <T extends Record<string, any>>(
  factory: () => Promise<T>,
  name: keyof T
) =>
  React.lazy(() =>
    factory()
      .then((m) => {
        // 验证导出是否存在
        if (!m[name]) {
          console.error(`Export "${String(name)}" not found in module`, m);
          throw new Error(`Export "${String(name)}" not found`);
        }
        return { default: m[name] as React.ComponentType<any> };
      })
      .catch((error) => {
        console.error("Failed to load module:", error);
        // 返回一个错误组件而不是让整个应用崩溃
        return {
          default: (() => (
            <div className="min-h-screen flex items-center justify-center p-4">
              <div className="text-center">
                <h2 className="text-xl font-bold text-red-600 mb-2">模块加载失败</h2>
                <p className="text-gray-600 mb-4">{error.message}</p>
                <button
                  onClick={() => window.location.reload()}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  刷新页面
                </button>
              </div>
            </div>
          )) as React.ComponentType<any>,
        };
      })
  );

// Onboarding
const WelcomePage = lazyNamed(() => import("@/app/pages/onboarding/WelcomePage"), "WelcomePage");
const PrivacySelectionPage = lazyNamed(() => import("@/app/pages/onboarding/PrivacySelectionPage"), "PrivacySelectionPage");
const RegistrationFlow = lazyNamed(() => import("@/app/pages/onboarding/RegistrationFlow"), "RegistrationFlow");

// Core
const HomePage = lazyNamed(() => import("@/app/pages/home/HomePage"), "HomePage");
const CategoryPage = lazyNamed(() => import("@/app/pages/category/CategoryPage"), "CategoryPage");
const ProductDetailPage = lazyNamed(() => import("@/app/pages/product/ProductDetailPage"), "ProductDetailPage");
const CartPage = lazyNamed(() => import("@/app/pages/cart/CartPage"), "CartPage");
const CheckoutPage = lazyNamed(() => import("@/app/pages/checkout/CheckoutPage"), "CheckoutPage");

// Profile
const UserProfilePage = lazyNamed(() => import("@/app/pages/profile/UserProfilePage"), "UserProfilePage");
const UserCenterPage = lazyNamed(() => import("@/app/pages/profile/UserCenterPage"), "UserCenterPage");
const OrdersPage = lazyNamed(() => import("@/app/pages/profile/OrdersPage"), "OrdersPage");
const PrivacyControlPage = lazyNamed(() => import("@/app/pages/profile/PrivacyControlPage"), "PrivacyControlPage");
const PreferencesPage = lazyNamed(() => import("@/app/pages/profile/PreferencesPage"), "PreferencesPage");
const HelpPage = lazyNamed(() => import("@/app/pages/profile/HelpPage"), "HelpPage");

// AI & AR
const AIAssistantPage = lazyNamed(() => import("@/app/pages/ai-assistant/AIAssistantPage"), "AIAssistantPage");
const ARStartPage = lazyNamed(() => import("@/app/pages/ar-viewer/ARStartPage"), "ARStartPage");
const ARViewerPage = lazyNamed(() => import("@/app/pages/ar-viewer/ARViewerPage"), "ARViewerPage");

// Quiz
const QuizIntroPage = lazyNamed(() => import("@/app/pages/quiz/QuizIntroPage"), "QuizIntroPage");
const QuizQuestionPage = lazyNamed(() => import("@/app/pages/quiz/QuizQuestionPage"), "QuizQuestionPage");
const QuizResultPage = lazyNamed(() => import("@/app/pages/quiz/QuizResultPage"), "QuizResultPage");

// Community
const CommunityHomePage = lazyNamed(() => import("@/app/pages/community/CommunityHomePage"), "CommunityHomePage");
const PostDetailPage = lazyNamed(() => import("@/app/pages/community/PostDetailPage"), "PostDetailPage");
const CreatePostPage = lazyNamed(() => import("@/app/pages/community/CreatePostPage"), "CreatePostPage");
const QAPage = lazyNamed(() => import("@/app/pages/community/QAPage"), "QAPage");
const ZKReportDetailPage = lazyNamed(() => import("@/app/pages/community/ZKReportDetailPage"), "ZKReportDetailPage");

// Admin
const AdminDashboardPage = lazyNamed(() => import("@/app/pages/admin/AdminDashboardPage"), "AdminDashboardPage");
const ProductManagementPage = lazyNamed(() => import("@/app/pages/admin/ProductManagementPage"), "ProductManagementPage");
const OrderManagementPage = lazyNamed(() => import("@/app/pages/admin/OrderManagementPage"), "OrderManagementPage");
const ContentModerationPage = lazyNamed(() => import("@/app/pages/admin/ContentModerationPage"), "ContentModerationPage");
const DataAnalyticsPage = lazyNamed(() => import("@/app/pages/admin/DataAnalyticsPage"), "DataAnalyticsPage");
const SupplyChainPage = lazyNamed(() => import("@/app/pages/admin/SupplyChainPage"), "SupplyChainPage");
const DistributionPage = lazyNamed(() => import("@/app/pages/admin/DistributionPage"), "DistributionPage");
const OperationsPage = lazyNamed(() => import("@/app/pages/admin/OperationsPage"), "OperationsPage");

// Hub
const DeviceHubPage = lazyNamed(() => import("@/app/pages/hub/DeviceHubPage"), "DeviceHubPage");
const ScenarioPage = lazyNamed(() => import("@/app/pages/hub/ScenarioPage"), "ScenarioPage");
const MultiDeviceSyncPage = lazyNamed(() => import("@/app/pages/hub/MultiDeviceSyncPage"), "MultiDeviceSyncPage");
const HealthAssetsPage = lazyNamed(() => import("@/app/pages/hub/HealthAssetsPage"), "HealthAssetsPage");
const ZKMedicalVaultPage = lazyNamed(() => import("@/app/pages/hub/ZKMedicalVaultPage"), "ZKMedicalVaultPage");

// Demo
const DesignSystemDemo = React.lazy(() => import("@/app/pages/demo/DesignSystemDemo"));

// System
const DeploymentStatusPage = lazyNamed(() => import("@/app/pages/system/DeploymentStatusPage"), "DeploymentStatusPage");

// ─── Loading fallback ────────────────────────────────────────────────────────

function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="text-center">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-400 border-t-transparent mb-3" />
        <p className="text-slate-500 text-sm">Loading...</p>
      </div>
    </div>
  );
}

// ─── Per-route error boundary ────────────────────────────────────────────────

class RouteErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error?: Error }
> {
  state = { hasError: false, error: undefined as Error | undefined };

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(err: Error) {
    console.error("[RouteErrorBoundary]", err);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 p-4">
          <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8 text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-amber-50 flex items-center justify-center">
              <svg className="w-8 h-8 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h2 className="text-xl text-neutral-900 mb-2">页面加载失败</h2>
            <p className="text-neutral-500 mb-4 text-sm">
              {this.state.error?.message || "模块加载时遇到错误"}
            </p>
            <button
              onClick={() => {
                this.setState({ hasError: false, error: undefined });
              }}
              className="w-full bg-blue-600 text-white py-3 px-6 rounded-xl hover:bg-blue-700 transition-colors shadow-sm"
            >
              重试
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

/** Wraps a lazy component in Suspense + RouteErrorBoundary */
function Lazy({ children }: { children: React.ReactNode }) {
  return (
    <RouteErrorBoundary>
      <React.Suspense fallback={<PageLoader />}>
        {children}
      </React.Suspense>
    </RouteErrorBoundary>
  );
}

// ─── App content (routes) ────────────────────────────────────────────────────

function AppContent() {
    const navigate = useNavigate();
    const { logout } = useUser();
    const { isBlur, setIsBlur } = usePrivacy();
    const [showSplash, setShowSplash] = React.useState(true);

    if (showSplash) {
        return <BrandSplash onComplete={() => setShowSplash(false)} />;
    }

    return (
        <>
            <SkeletonStyles />
            <CamouflageScreen />
            <GlobalAIAssistant />
            <OfflinePushBanner />
            <Routes>
                <Route path="/welcome" element={
                    <Lazy>
                        <WelcomePage 
                            onStart={() => navigate("/privacy")} 
                            onPrivacyPolicy={() => alert("Privacy Policy: Your data is secure.")} 
                        />
                    </Lazy>
                } />
                
                <Route path="/privacy" element={
                    <Lazy>
                        <PrivacySelectionPage 
                            onSelect={(mode: string) => {
                                console.log("Selected mode:", mode);
                                navigate("/register");
                            }} 
                            onBack={() => navigate("/welcome")} 
                        />
                    </Lazy>
                } />
                
                <Route path="/register" element={
                    <Lazy><RegistrationFlow onComplete={() => navigate("/")} /></Lazy>
                } />
                
                <Route path="/device-hub" element={<Lazy><DeviceHubPage /></Lazy>} />
                <Route path="/scenarios" element={<Lazy><ScenarioPage /></Lazy>} />
                <Route path="/sync-protocol" element={<Lazy><MultiDeviceSyncPage /></Lazy>} />
                <Route path="/health-assets" element={<Lazy><HealthAssetsPage /></Lazy>} />
                <Route path="/medical-vault" element={<Lazy><ZKMedicalVaultPage /></Lazy>} />
                
                <Route path="/" element={
                    <Lazy>
                        <HomePage 
                            onLogout={logout}
                            privacyMode={isBlur}
                            onPrivacyToggle={setIsBlur}
                        />
                    </Lazy>
                } />
                <Route path="/category" element={<Lazy><CategoryPage privacyMode={isBlur} onPrivacyToggle={setIsBlur} /></Lazy>} />
                <Route path="/product/:id" element={<Lazy><ProductDetailPage /></Lazy>} />
                <Route path="/cart" element={<Lazy><CartPage /></Lazy>} />
                <Route path="/checkout" element={<Lazy><CheckoutPage /></Lazy>} />
                <Route path="/profile" element={<Lazy><UserProfilePage /></Lazy>} />
                <Route path="/ai-assistant" element={<Lazy><AIAssistantPage /></Lazy>} />
                <Route path="/ar-start" element={<Lazy><ARStartPage /></Lazy>} />
                <Route path="/ar-viewer" element={<Lazy><ARViewerPage /></Lazy>} />
                <Route path="/quiz-intro" element={<Lazy><QuizIntroPage /></Lazy>} />
                <Route path="/quiz-question" element={<Lazy><QuizQuestionPage /></Lazy>} />
                <Route path="/quiz-result" element={<Lazy><QuizResultPage /></Lazy>} />
                <Route path="/community" element={<Lazy><CommunityHomePage /></Lazy>} />
                <Route path="/community/post/:id" element={<Lazy><PostDetailPage /></Lazy>} />
                <Route path="/community/create-post" element={<Lazy><CreatePostPage /></Lazy>} />
                <Route path="/community/qa" element={<Lazy><QAPage /></Lazy>} />
                <Route path="/community/zk-report/:id" element={<Lazy><ZKReportDetailPage /></Lazy>} />
                
                <Route path="/user-center" element={<Lazy><UserCenterPage /></Lazy>} />
                <Route path="/orders" element={<Lazy><OrdersPage /></Lazy>} />
                <Route path="/privacy-control" element={<Lazy><PrivacyControlPage /></Lazy>} />
                <Route path="/preferences" element={<Lazy><PreferencesPage /></Lazy>} />
                <Route path="/help" element={<Lazy><HelpPage /></Lazy>} />
                
                <Route path="/admin-dashboard" element={<Lazy><AdminDashboardPage /></Lazy>} />
                <Route path="/product-management" element={<Lazy><ProductManagementPage /></Lazy>} />
                <Route path="/order-management" element={<Lazy><OrderManagementPage /></Lazy>} />
                <Route path="/content-moderation" element={<Lazy><ContentModerationPage /></Lazy>} />
                <Route path="/data-analytics" element={<Lazy><DataAnalyticsPage /></Lazy>} />
                <Route path="/supply-chain" element={<Lazy><SupplyChainPage /></Lazy>} />
                <Route path="/distribution" element={<Lazy><DistributionPage /></Lazy>} />
                <Route path="/operations" element={<Lazy><OperationsPage /></Lazy>} />
                <Route path="/design-system-demo" element={<Lazy><DesignSystemDemo /></Lazy>} />
                <Route path="/deployment-status" element={<Lazy><DeploymentStatusPage /></Lazy>} />

                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </>
    );
}

// ─── Root ────────────────────────────────────────────────────────────────────

export default function App() {
  React.useEffect(() => {
    console.log("[HaiLan] Application Heartbeat - Initialized Successfully");
    
    // @ts-ignore
    const isProd = !!(import.meta.env?.PROD);

    if (isProd) {
      registerServiceWorker({
        onSuccess: () => console.log('[PWA] Ready'),
        onUpdate: () => console.log('[PWA] Update'),
        onOfflineReady: () => toast.success('已可离线使用'),
        onError: (err) => console.error('[PWA] Error', err),
      });
    }
  }, []);

  return (
    <ErrorBoundary>
      <CustomRouter>
        <UserProvider>
          <CartProvider>
            <PrivacyProvider>
              <PaymentProvider>
                <AppContent />
                <Toaster position="top-center" />
                <InstallPrompt />
                <UpdatePrompt />
              </PaymentProvider>
            </PrivacyProvider>
          </CartProvider>
        </UserProvider>
      </CustomRouter>
    </ErrorBoundary>
  );
}
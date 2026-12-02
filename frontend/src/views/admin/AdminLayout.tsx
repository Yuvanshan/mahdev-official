import React, { useState } from 'react';
import {
  LayoutDashboard,
  Building2,
  Briefcase,
  Package,
  FolderTree,
  ShoppingBag,
  Calendar,
  Users,
  Boxes,
  Layers,
  Flag,
  Building,
  MessageSquare,
  FileText,
  Tag,
  Globe,
  Settings,
  ShieldCheck,
  History,
  LogOut,
  ChevronRight,
  Menu,
  X,
  ExternalLink,
  Shield,
  Bell,
  BarChart2,
  Database,
  Loader2,
  Mail,
  HelpCircle,
  Link2,
  Sparkles,
  Gift,
  Star,
  Search,
  BookOpen,
} from 'lucide-react';
import { activeDatabaseName } from '../../lib/firebase';
import { AdminSectionId } from '../../types/admin';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { useFirestoreDataContext } from '../../context/FirestoreDataContext';
import { AdminNotificationCenter } from '../../components/admin/AdminNotificationCenter';
import { SEOHead } from '../../components/layout/SEOHead';
import { CANONICAL_SITE_ORIGIN } from '../../config/site';
import { BrandLogo } from '../../components/layout/BrandLogo';
import {
  ADMIN_PORTAL_PATH,
  canonicalizeAdminPath,
  getAdminPortalPath,
  isAdminPortalPath,
} from '../../config/adminRoutes';

const AdminLoginView = React.lazy(() => import('./AdminLoginView').then((module) => ({ default: module.AdminLoginView })));
const AdminDashboardView = React.lazy(() => import('./AdminDashboardView').then((module) => ({ default: module.AdminDashboardView })));
const AdminAnalyticsView = React.lazy(() => import('./AdminAnalyticsView').then((module) => ({ default: module.AdminAnalyticsView })));
const AdminDivisionsView = React.lazy(() => import('./AdminDivisionsView').then((module) => ({ default: module.AdminDivisionsView })));
const AdminStatisticsView = React.lazy(() => import('./AdminStatisticsView').then((module) => ({ default: module.AdminStatisticsView })));
const AdminSocialMediaView = React.lazy(() => import('./AdminSocialMediaView').then((module) => ({ default: module.AdminSocialMediaView })));
const AdminServicesView = React.lazy(() => import('./AdminServicesView').then((module) => ({ default: module.AdminServicesView })));
const AdminProductsView = React.lazy(() => import('./AdminProductsView').then((module) => ({ default: module.AdminProductsView })));
const AdminCategoriesView = React.lazy(() => import('./AdminCategoriesView').then((module) => ({ default: module.AdminCategoriesView })));
const AdminPackagesView = React.lazy(() => import('./AdminPackagesView').then((module) => ({ default: module.AdminPackagesView })));
const AdminPortfolioView = React.lazy(() => import('./AdminPortfolioView').then((module) => ({ default: module.AdminPortfolioView })));
const AdminCareersView = React.lazy(() => import('./AdminCareersView').then((module) => ({ default: module.AdminCareersView })));
const AdminGalleryView = React.lazy(() => import('./AdminGalleryView').then((module) => ({ default: module.AdminGalleryView })));
const AdminFaqsView = React.lazy(() => import('./AdminFaqsView').then((module) => ({ default: module.AdminFaqsView })));
const AdminMilestonesView = React.lazy(() => import('./AdminMilestonesView').then((module) => ({ default: module.AdminMilestonesView })));
const AdminCompaniesView = React.lazy(() => import('./AdminCompaniesView').then((module) => ({ default: module.AdminCompaniesView })));
const AdminSearchesView = React.lazy(() => import('./AdminSearchesView').then((module) => ({ default: module.AdminSearchesView })));
const AdminReviewsView = React.lazy(() => import('./AdminReviewsView').then((module) => ({ default: module.AdminReviewsView })));
const AdminTestimonialsView = React.lazy(() => import('./AdminTestimonialsView').then((module) => ({ default: module.AdminTestimonialsView })));
const AdminPagesView = React.lazy(() => import('./AdminPagesView').then((module) => ({ default: module.AdminPagesView })));
const AdminBannersView = React.lazy(() => import('./AdminBannersView').then((module) => ({ default: module.AdminBannersView })));
const AdminCouponsView = React.lazy(() => import('./AdminCouponsView').then((module) => ({ default: module.AdminCouponsView })));
const AdminEnquiriesView = React.lazy(() => import('./AdminEnquiriesView').then((module) => ({ default: module.AdminEnquiriesView })));
const AdminOrdersView = React.lazy(() => import('./AdminOrdersView').then((module) => ({ default: module.AdminOrdersView })));
const AdminOrderConfirmationsView = React.lazy(() => import('./AdminOrderConfirmationsView').then((module) => ({ default: module.AdminOrderConfirmationsView })));
const AdminBookingsView = React.lazy(() => import('./AdminBookingsView').then((module) => ({ default: module.AdminBookingsView })));
const AdminCustomersView = React.lazy(() => import('./AdminCustomersView').then((module) => ({ default: module.AdminCustomersView })));
const AdminInventoryView = React.lazy(() => import('./AdminInventoryView').then((module) => ({ default: module.AdminInventoryView })));
const AdminMediaView = React.lazy(() => import('./AdminMediaView').then((module) => ({ default: module.AdminMediaView })));
const AdminSeoView = React.lazy(() => import('./AdminSeoView').then((module) => ({ default: module.AdminSeoView })));
const AdminSettingsView = React.lazy(() => import('./AdminSettingsView').then((module) => ({ default: module.AdminSettingsView })));
const AdminUsersView = React.lazy(() => import('./AdminUsersView').then((module) => ({ default: module.AdminUsersView })));
const AdminAuditLogsView = React.lazy(() => import('./AdminAuditLogsView').then((module) => ({ default: module.AdminAuditLogsView })));
const AdminHomepageView = React.lazy(() => import('./AdminHomepageView').then((module) => ({ default: module.AdminHomepageView })));
const AdminSeasonalThemesView = React.lazy(() => import('./AdminSeasonalThemesView').then((module) => ({ default: module.AdminSeasonalThemesView })));
const AdminSeasonalWishesView = React.lazy(() => import('./AdminSeasonalWishesView').then((module) => ({ default: module.AdminSeasonalWishesView })));
const AdminWebsiteContentView = React.lazy(() => import('./AdminWebsiteContentView').then((module) => ({ default: module.AdminWebsiteContentView })));
const AdminGenericView = React.lazy(() => import('./AdminGenericView').then((module) => ({ default: module.AdminGenericView })));

const AdminSectionSkeleton: React.FC = () => (
  <div className="p-6 sm:p-8 max-w-7xl mx-auto animate-pulse space-y-6">
    <div className="flex items-center justify-between pb-6 border-b border-slate-200">
      <div className="space-y-2">
        <div className="h-7 w-48 bg-slate-200 rounded-lg" />
        <div className="h-4 w-72 bg-slate-200 rounded-md" />
      </div>
      <div className="h-9 w-32 bg-slate-200 rounded-lg" />
    </div>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="h-32 bg-white rounded-xl border border-slate-200 shadow-xs" />
      <div className="h-32 bg-white rounded-xl border border-slate-200 shadow-xs" />
      <div className="h-32 bg-white rounded-xl border border-slate-200 shadow-xs" />
    </div>
    <div className="h-96 bg-white rounded-xl border border-slate-200 shadow-xs" />
  </div>
);

interface AdminLayoutProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

interface SidebarItem {
  id: AdminSectionId;
  label: string;
  icon: React.ElementType;
}

const SIDEBAR_GROUPS: { id: string; label: string; items: SidebarItem[] }[] = [
  {
    id: 'overview',
    label: 'Overview',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'analytics', label: 'Analytics & Reports', icon: BarChart2 },
    ],
  },
  {
    id: 'website',
    label: 'Website & Content',
    items: [
      { id: 'homepage', label: 'Homepage CMS', icon: Globe },
      { id: 'website-content', label: 'Website Content', icon: FileText },
      { id: 'seasonal-themes', label: 'Seasonal Themes', icon: Sparkles },
      { id: 'seasonal-wishes', label: 'Seasonal Wishes & Campaigns', icon: Gift },
      { id: 'statistics', label: 'Statistics & Experience', icon: BarChart2 },
      { id: 'social-media', label: 'Social Media', icon: Link2 },
      { id: 'pages', label: 'Pages & Blog Posts', icon: BookOpen },
      { id: 'faqs', label: 'FAQs', icon: HelpCircle },
      { id: 'banners', label: 'Banners', icon: Tag },
      { id: 'media', label: 'Media Assets', icon: Layers },
      { id: 'seo', label: 'SEO Engine', icon: Globe },
    ],
  },
  {
    id: 'catalog',
    label: 'Services & Catalog',
    items: [
      { id: 'divisions', label: 'Divisions', icon: Building2 },
      { id: 'services', label: 'Services', icon: Briefcase },
      { id: 'products', label: 'Products', icon: Package },
      { id: 'categories', label: 'Categories', icon: FolderTree },
      { id: 'packages', label: 'Packages', icon: Layers },
      { id: 'portfolio', label: 'Projects', icon: Layers },
      { id: 'careers', label: 'Careers', icon: Briefcase },
      { id: 'gallery', label: 'Gallery', icon: Layers },
      { id: 'milestones', label: 'Milestones', icon: Flag },
      { id: 'companies', label: 'Companies', icon: Building },
      { id: 'testimonials', label: 'Testimonials', icon: MessageSquare },
      { id: 'reviews', label: 'Product Reviews', icon: Star },
      { id: 'inventory', label: 'Inventory', icon: Boxes },
    ],
  },
  {
    id: 'sales',
    label: 'Sales & Customers',
    items: [
      { id: 'enquiries', label: 'Website Enquiries', icon: Mail },
      { id: 'orders', label: 'Orders', icon: ShoppingBag },
      { id: 'order-confirmations', label: 'Design Confirmations', icon: Link2 },
      { id: 'bookings', label: 'Bookings', icon: Calendar },
      { id: 'customers', label: 'Customers', icon: Users },
      { id: 'coupons', label: 'Coupons', icon: Tag },
    ],
  },
  {
    id: 'administration',
    label: 'Administration',
    items: [
      { id: 'searches', label: 'Search History', icon: Search },
      { id: 'settings', label: 'Settings', icon: Settings },
      { id: 'users', label: 'Users & Roles', icon: ShieldCheck },
      { id: 'audit-logs', label: 'Audit Logs', icon: History },
    ],
  },
];
const SIDEBAR_ITEMS = SIDEBAR_GROUPS.flatMap((group) => group.items);
const isKnownSidebarSection = (section: string) =>
  SIDEBAR_ITEMS.some((item) => item.id === section) || section === 'blogs' || section === 'top-banner';
const getVisibleNavSection = (section: AdminSectionId): string => {
  if (section === 'blogs') return 'pages';
  if (section === 'top-banner') return 'banners';
  if (section === 'about-us' || section === 'legal-pages') return 'website-content';
  return section;
};

export const AdminLayout: React.FC<AdminLayoutProps> = ({ currentPath, onNavigate }) => {
  const { admin, session, isAuthenticated, isRestoringSession, logout, ensureSessionRestored } = useAdminAuth();
  React.useEffect(() => {
    ensureSessionRestored();
  }, [ensureSessionRestored]);
  const { refreshAll } = useFirestoreDataContext();

  // Admin views read from the shared CMS/data stores, which public routes fill
  // lazily per page. Load every collection fresh once the admin session is
  // active so gallery, services, divisions, products, etc. are populated with
  // admin-visible records (drafts and hidden items included).
  React.useEffect(() => {
    if (!isAuthenticated || !admin) return;
    void refreshAll(true).catch((error: unknown) => {
      console.error('[AdminLayout] Could not load admin data:', error);
    });
  }, [isAuthenticated, admin?.id, refreshAll]);
  const getPathSection = (path: string) =>
    path.slice(ADMIN_PORTAL_PATH.length).split('/').filter(Boolean)[0]?.toLowerCase();
  React.useEffect(() => {
    const parts = currentPath.slice(ADMIN_PORTAL_PATH.length).split('/').filter(Boolean);
    if (parts[0] !== 'v2') return;
    onNavigate(parts[1] ? getAdminPortalPath(parts[1]) : getAdminPortalPath());
  }, [currentPath, onNavigate]);
  const [activeSection, setActiveSection] = useState<AdminSectionId>(() => {
    if (typeof window !== 'undefined' && currentPath) {
      const slug = getPathSection(currentPath);
      if (slug) {
        if (slug === 'projects') return 'portfolio';
        if (slug === 'about-us' || slug === 'legal-pages' || slug === 'website-content') {
          return slug as AdminSectionId;
        }
        if (isKnownSidebarSection(slug)) return slug as AdminSectionId;
      }
    }
    return 'dashboard';
  });
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [expandedGroup, setExpandedGroup] = useState('overview');

  // Synchronize activeSection whenever currentPath prop changes
  React.useEffect(() => {
    if (currentPath) {
      const slug = getPathSection(currentPath);
      if (slug) {
        const sec = (slug === 'projects' ? 'portfolio' : slug) as AdminSectionId;
        if (isKnownSidebarSection(sec)) {
          setActiveSection(sec);
        }
      } else if (currentPath === ADMIN_PORTAL_PATH || currentPath === `${ADMIN_PORTAL_PATH}/`) {
        setActiveSection('dashboard');
      }
    }
  }, [currentPath]);

  React.useEffect(() => {
    const visibleSection = getVisibleNavSection(activeSection);
    const activeGroup = SIDEBAR_GROUPS.find((group) =>
      group.items.some((item) => item.id === visibleSection)
    );
    if (activeGroup) setExpandedGroup(activeGroup.id);
  }, [activeSection]);

  const handleSelectSection = (sec: AdminSectionId) => {
    setActiveSection(sec);
    setIsMobileMenuOpen(false);
    onNavigate(sec === 'dashboard' ? getAdminPortalPath() : getAdminPortalPath(sec));
  };

  // 1. Authentication Guard: If not authenticated, show Admin Login View immediately
  // Avoid flashing the login form while an existing session is being checked.
  if (isRestoringSession && !admin) {
    return <div className="min-h-dvh bg-slate-950" />;
  }

  if (!isAuthenticated || !admin) {
    return (
      <React.Suspense fallback={<div className="min-h-dvh bg-slate-950" />}>
        <AdminLoginView onNavigate={onNavigate} onSuccess={() => setActiveSection('dashboard')} />
      </React.Suspense>
    );
  }

  // Render appropriate view based on active section
  const renderActiveView = () => {
    switch (activeSection) {
      case 'dashboard':
        return (
          <AdminDashboardView
            {...({
              onNavigateSection: (sec: any) => setActiveSection(sec as AdminSectionId),
              onNavigateSite: onNavigate,
            } as any)}
          />
        );
      case 'analytics':
        return (
          <AdminAnalyticsView
            {...({
              onNavigateSection: (sec: any) => setActiveSection(sec as AdminSectionId),
              onNavigateSite: onNavigate,
            } as any)}
          />
        );
      case 'homepage':
        return <AdminHomepageView />;
      case 'seasonal-themes':
        return <AdminSeasonalThemesView />;
      case 'seasonal-wishes':
        return <AdminSeasonalWishesView />;
      case 'website-content':
      case 'about-us':
      case 'legal-pages':
        return (
          <AdminWebsiteContentView
            initialTab={
              activeSection === 'about-us'
                ? 'about'
                : activeSection === 'legal-pages'
                ? 'terms'
                : 'about'
            }
            onNavigate={onNavigate}
          />
        );
      case 'divisions':
        return <AdminDivisionsView />;
      case 'statistics':
        return <AdminStatisticsView />;
      case 'social-media':
        return <AdminSocialMediaView />;
      case 'services':
        return <AdminServicesView />;
      case 'products':
        return <AdminProductsView />;
      case 'categories':
        return <AdminCategoriesView />;
      case 'packages':
        return <AdminPackagesView />;
      case 'portfolio':
        return <AdminPortfolioView />;
      case 'careers':
        return <AdminCareersView />;
      case 'gallery':
        return <AdminGalleryView />;
      case 'milestones':
        return <AdminMilestonesView />;
      case 'companies':
        return <AdminCompaniesView />;
      case 'testimonials':
        return <AdminTestimonialsView />;
      case 'reviews':
        return <AdminReviewsView />;
      case 'searches':
        return <AdminSearchesView />;
      case 'faqs':
        return <AdminFaqsView />;
      case 'pages':
        return <AdminPagesView />;
      case 'blogs':
        return <AdminPagesView contentType="blog" />;
      case 'top-banner':
        return <AdminBannersView fixedPlacement="home_hero" />;
      case 'banners':
        return <AdminBannersView />;
      case 'coupons':
        return <AdminCouponsView />;
      case 'enquiries':
        return <AdminEnquiriesView />;
      case 'orders':
        return <AdminOrdersView />;
      case 'order-confirmations':
        return <AdminOrderConfirmationsView />;
      case 'bookings':
        return <AdminBookingsView />;
      case 'customers':
        return <AdminCustomersView />;
      case 'inventory':
        return <AdminInventoryView />;
      case 'media':
        return <AdminMediaView />;
      case 'seo':
        return <AdminSeoView />;
      case 'settings':
        return <AdminSettingsView />;
      case 'users':
        return <AdminUsersView />;
      case 'audit-logs':
        return <AdminAuditLogsView />;
      default:
        return (
          <AdminGenericView
            {...({
              sectionId: activeSection as any,
              onNavigateSection: (sec: any) => setActiveSection(sec),
            } as any)}
          />
        );
    }
  };

  return (
    <div data-admin-portal className="min-h-dvh bg-slate-100/90 text-slate-900 flex font-sans antialiased">
      <SEOHead
        title={`Admin: ${activeSection.toUpperCase()} | Mahdev Pvt Ltd Console`}
        description="Administrative Operations Console for Mahdev Pvt Ltd enterprise management."
        canonicalUrl={`${CANONICAL_SITE_ORIGIN}/admin`}
      />

      {/* Mobile Drawer Backdrop */}
      {isMobileMenuOpen && (
        <div
          onClick={() => setIsMobileMenuOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* SIDEBAR (Desktop & Mobile Drawer) */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-dvh w-64 bg-slate-950 text-slate-300 flex flex-col border-r border-slate-800/80 transition-transform duration-200 ease-in-out shrink-0 ${
          isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Sidebar Brand Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <BrandLogo size="sm" theme="dark" onClick={() => onNavigate('/')} />
          </div>

          <button
            onClick={() => setIsMobileMenuOpen(false)}
            className="p-1 rounded-lg text-slate-400 hover:text-white lg:hidden cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sidebar Navigation Items */}
        <div className="flex-1 overflow-y-auto py-3 px-3 space-y-0.5 custom-scrollbar">
          <span className="px-3 py-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 block">
            Enterprise Controls
          </span>

          {SIDEBAR_GROUPS.map((group) => {
            const isExpanded = expandedGroup === group.id;
            return (
              <div key={group.id}>
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  aria-controls={`admin-nav-${group.id}`}
                  onClick={() => setExpandedGroup(isExpanded ? '' : group.id)}
                  className="w-full flex items-center justify-between px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 hover:text-slate-200 transition-colors"
                >
                  <span>{group.label}</span>
                  <ChevronRight className={`h-3.5 w-3.5 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                </button>
                <div
                  id={`admin-nav-${group.id}`}
                  hidden={!isExpanded}
                  className="ml-2 space-y-0.5 border-l border-slate-800 pl-2"
                >
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = getVisibleNavSection(activeSection) === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => handleSelectSection(item.id)}
                        className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer group ${
                          isActive
                            ? 'bg-blue-600 text-white shadow-md shadow-blue-900/40 font-bold'
                            : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                        }`}
                      >
                        <Icon
                          className={`w-4 h-4 shrink-0 transition-transform ${
                            isActive ? 'text-white' : 'text-slate-500 group-hover:text-slate-300'
                          }`}
                        />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Sidebar Footer User Info */}
        <div className="p-3 border-t border-slate-800/80 bg-slate-950/90 space-y-2">
          <div className="flex items-center gap-2.5 p-2 rounded-xl bg-slate-900/90 border border-slate-800/80">
            <img
              src={admin.avatarUrl}
              alt={admin.name}
              className="w-8 h-8 rounded-lg object-cover ring-1 ring-blue-500/50 shrink-0"
            />
            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold text-white truncate">{admin.name}</div>
              <div className="text-[10px] text-blue-400 font-mono uppercase truncate">
                {String(admin.role || 'Admin').replace(/_/g, ' ')}
              </div>
            </div>
          </div>

          <div className="flex gap-1.5">
            <button
              onClick={() => onNavigate('/')}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-[11px] font-medium text-slate-400 hover:text-slate-200 transition-colors cursor-pointer border border-slate-800"
              title="Return to Public Site"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Public Site</span>
            </button>

            <button
              onClick={logout}
              className="flex items-center justify-center p-2 rounded-xl bg-slate-900 hover:bg-rose-950/80 text-slate-400 hover:text-rose-300 transition-colors cursor-pointer border border-slate-800 hover:border-rose-800"
              title="End Administrative Session"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* TOP BAR */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 py-3.5 flex items-center justify-between shadow-2xs">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 lg:hidden cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold block">
                Administrative Workspace
              </span>
              <h1 className="font-display text-base font-bold text-slate-900 capitalize">
                {String(activeSection || 'dashboard').replace(/-/g, ' ')}
              </h1>
            </div>
          </div>

          {/* Top Bar Right Tools */}
          <div className="flex items-center gap-3">
            <AdminNotificationCenter onNavigate={(path) => {
              if (isAdminPortalPath(path)) {
                const canonicalPath = canonicalizeAdminPath(path).split('?')[0];
                const cleaned = canonicalPath.slice(ADMIN_PORTAL_PATH.length).split('/').filter(Boolean)[0];
                const section = (cleaned || 'dashboard') as AdminSectionId;
                handleSelectSection(section);
              } else {
                onNavigate(path);
              }
            }} />

            <button
              onClick={() => setActiveSection('settings')}
              className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50/80 hover:bg-blue-100 text-blue-800 border border-blue-200/80 text-[11px] font-mono font-bold transition-colors cursor-pointer"
              title="Click to view Database Diagnostics in Settings"
            >
              <Database className="w-3 h-3 text-blue-600" />
              <span>DB: {activeDatabaseName}</span>
            </button>

            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-mono font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
              <span>TLS 1.3 SECURE</span>
            </div>

            <div className="h-4 w-px bg-slate-200 hidden sm:block" />

            <button
              onClick={() => onNavigate('/')}
              className="text-xs font-semibold text-slate-600 hover:text-blue-600 transition-colors hidden md:inline-flex items-center gap-1 cursor-pointer"
            >
              <span>Public Portal</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>
        </header>

        {/* WORKSPACE BODY */}
        <section className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-7xl w-full mx-auto">
          <React.Suspense fallback={<AdminSectionSkeleton />}>
            {renderActiveView()}
          </React.Suspense>
        </section>
      </div>
    </div>
  );
};

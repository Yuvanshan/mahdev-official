import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Banknote,
  ShoppingBag,
  Calendar,
  Package,
  ArrowUpRight,
  TrendingUp,
  CheckCircle2,
  AlertCircle,
  Truck,
  ExternalLink,
  ChevronRight,
  Sparkles,
  ShieldCheck,
  RefreshCw,
  Search,
  Award,
  ArrowRight,
  Activity,
  CalendarRange,
  Zap,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { AdminInlineImageTool } from '../../components/admin/AdminInlineImageTool';
import { useFirestoreDataContext } from '../../context/FirestoreDataContext';
import { firestoreOrdersService } from '../../services/firestore/orders';
import { firestoreBookingsService } from '../../services/firestore/bookings';
import { firestoreProductsService } from '../../services/firestore/products';
import {
  FirestoreOrder,
  FirestoreBooking,
  FirestoreProduct,
} from '../../types/firestore';

interface AdminDashboardViewProps {
  onNavigateSection: (sectionId: string) => void;
  onNavigateSite: (path: string) => void;
}

type DateFilterType = 'today' | 'this_week' | 'this_month' | 'this_year' | 'all' | 'custom';

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  onNavigateSection,
  onNavigateSite,
}) => {
  const { siteSettings } = useFirestoreDataContext();

  // Firestore collection states
  const [orders, setOrders] = useState<FirestoreOrder[]>([]);
  const [bookings, setBookings] = useState<FirestoreBooking[]>([]);
  const [products, setProducts] = useState<FirestoreProduct[]>([]);

  // Connection & Loading state
  const [loadingOrders, setLoadingOrders] = useState<boolean>(true);
  const [loadingBookings, setLoadingBookings] = useState<boolean>(true);
  const [loadingProducts, setLoadingProducts] = useState<boolean>(true);
  const isLoading = loadingOrders || loadingBookings || loadingProducts;

  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [isLiveConnected, setIsLiveConnected] = useState<boolean>(false);

  // Date Filtering State
  const [dateFilter, setDateFilter] = useState<DateFilterType>('this_month');
  const [customStartDate, setCustomStartDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return d.toISOString().split('T')[0];
  });
  const [customEndDate, setCustomEndDate] = useState<string>(() => {
    return new Date().toISOString().split('T')[0];
  });

  // Active Currency Formatting helper
  const currencyCode = siteSettings?.currency || siteSettings?.defaultCurrency || 'LKR';

  const formatCurrency = useCallback(
    (amount: number) => {
      const val = isNaN(amount) || amount === null || amount === undefined ? 0 : amount;
      const formatted = new Intl.NumberFormat('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(val);

      if (currencyCode === 'LKR' || currencyCode === 'Rs' || currencyCode === 'Rs.') {
        return `Rs. ${formatted}`;
      }
      if (currencyCode === 'USD') {
        return `$${formatted} USD`;
      }
      if (currencyCode === 'EUR') {
        return `€${formatted}`;
      }
      if (currencyCode === 'GBP') {
        return `£${formatted}`;
      }
      return `${currencyCode} ${formatted}`;
    },
    [currencyCode]
  );

  // Setup Real-time Firestore Subscriptions
  useEffect(() => {
    let isMounted = true;
    setLoadingOrders(true);
    setLoadingBookings(true);
    setLoadingProducts(true);
    setFetchError(null);

    let unsubOrders: (() => void) | undefined;
    let unsubBookings: (() => void) | undefined;
    let unsubProducts: (() => void) | undefined;

    try {
      unsubOrders = firestoreOrdersService.subscribeAllOrders(
        (data) => {
          if (isMounted) {
            setOrders(data);
            setIsLiveConnected(true);
            setLoadingOrders(false);
          }
        },
        (err) => {
          console.warn('[AdminDashboard] Orders subscription error:', err);
          if (isMounted) {
            setFetchError('Failed to establish real-time connection to telemetry.');
            setLoadingOrders(false);
          }
        }
      );

      unsubBookings = firestoreBookingsService.subscribeAllBookings(
        (data) => {
          if (isMounted) {
            setBookings(data);
            setLoadingBookings(false);
          }
        },
        (err) => {
          console.warn('[AdminDashboard] Bookings subscription error:', err);
          if (isMounted) setLoadingBookings(false);
        }
      );

      unsubProducts = firestoreProductsService.subscribeProducts(
        undefined,
        (data) => {
          if (isMounted) {
            setProducts(data);
            setLoadingProducts(false);
          }
        }
      );

    } catch (err: any) {
      console.error('[AdminDashboard] Subscriptions setup error:', err);
      if (isMounted) {
        setFetchError(err?.message || 'Error connecting to real-time telemetry service.');
        setLoadingOrders(false);
        setLoadingBookings(false);
        setLoadingProducts(false);
      }
    }

    return () => {
      isMounted = false;
      if (unsubOrders) unsubOrders();
      if (unsubBookings) unsubBookings();
      if (unsubProducts) unsubProducts();
    };
  }, []);

  // Manual Refresh Handler
  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    setFetchError(null);
    try {
      const [o, b, p] = await Promise.all([
        firestoreOrdersService.getOrders({ limit: 100 }),
        firestoreBookingsService.getBookings({ limit: 100 }),
        firestoreProductsService.getProducts(undefined, true),
      ]);
      setOrders(o);
      setBookings(b);
      setProducts(p);
    } catch (err: any) {
      setFetchError('Unable to refresh telemetry data: ' + (err?.message || 'Network error'));
    } finally {
      setIsRefreshing(false);
    }
  };

  // Date Range calculation
  const dateRangeBounds = useMemo(() => {
    const now = new Date();
    const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999).getTime();
    let start = 0;

    switch (dateFilter) {
      case 'today':
        start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0).getTime();
        break;
      case 'this_week': {
        const d = new Date(now);
        const day = d.getDay();
        const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Monday
        d.setDate(diff);
        d.setHours(0, 0, 0, 0);
        start = d.getTime();
        break;
      }
      case 'this_month':
        start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0).getTime();
        break;
      case 'this_year':
        start = new Date(now.getFullYear(), 0, 1, 0, 0, 0, 0).getTime();
        break;
      case 'custom':
        start = customStartDate ? new Date(`${customStartDate}T00:00:00`).getTime() : 0;
        return {
          start,
          end: customEndDate ? new Date(`${customEndDate}T23:59:59.999`).getTime() : end,
        };
      case 'all':
      default:
        start = 0;
        break;
    }

    return { start, end };
  }, [dateFilter, customStartDate, customEndDate]);

  // Filter Orders and Bookings strictly by Date Range
  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const t = new Date(o.createdAt || 0).getTime();
      return t >= dateRangeBounds.start && t <= dateRangeBounds.end;
    });
  }, [orders, dateRangeBounds]);

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      const t = new Date(b.createdAt || 0).getTime();
      return t >= dateRangeBounds.start && t <= dateRangeBounds.end;
    });
  }, [bookings, dateRangeBounds]);

  // Core Financial & Operational Aggregations from Real Firestore Documents
  const metrics = useMemo(() => {
    // 1. Paid / Settled Transactions
    const paidOrders = filteredOrders.filter(
      (o) => o.paymentStatus === 'paid' || o.status === 'completed' || o.status === 'delivered'
    );
    const paidBookings = filteredBookings.filter(
      (b) =>
        b.paymentStatus === 'paid' ||
        b.paymentStatus === 'deposit_paid' ||
        b.status === 'completed'
    );

    const periodRevenue =
      paidOrders.reduce((s, o) => s + (Number(o.total) || 0), 0) +
      paidBookings.reduce((s, b) => s + (Number(b.price) || 0), 0);
    // All-time gross revenue
    const allPaidOrders = orders.filter(
      (o) => o.paymentStatus === 'paid' || o.status === 'completed' || o.status === 'delivered'
    );
    const allPaidBookings = bookings.filter(
      (b) =>
        b.paymentStatus === 'paid' ||
        b.paymentStatus === 'deposit_paid' ||
        b.status === 'completed'
    );
    const allTimeRevenue =
      allPaidOrders.reduce((s, o) => s + (Number(o.total) || 0), 0) +
      allPaidBookings.reduce((s, b) => s + (Number(b.price) || 0), 0);

    // 2. Order Breakdown
    const pendingOrders = filteredOrders.filter(
      (o) =>
        o.paymentStatus === 'pending' ||
        o.paymentStatus === 'unpaid' ||
        o.status === 'pending' ||
        o.status === 'pending_payment'
    );
    const dispatchedOrders = filteredOrders.filter(
      (o) => o.status === 'shipped' || o.status === 'dispatched' || o.status === 'out_for_delivery'
    );
    // 3. Booking Breakdown
    const pendingApprovalBookings = filteredBookings.filter(
      (b) =>
        b.status === 'pending' ||
        b.paymentStatus === 'unpaid' ||
        b.paymentStatus === 'pending'
    );
    const scheduledBookings = filteredBookings.filter(
      (b) => b.status === 'confirmed' || b.status === 'scheduled'
    );
    const completedBookings = filteredBookings.filter((b) => b.status === 'completed');

    // Products & inventory breakdown (from real Firestore products collection)
    const activeProducts = products.filter((p) => p.status === 'active').length;
    const lowStockProducts = products.filter((p) => (p.stock || 0) > 0 && (p.stock || 0) <= 10).length;
    const outOfStockProducts = products.filter((p) => (p.stock || 0) === 0).length;

    // Average order value
    const totalSettledTransactions = paidOrders.length + paidBookings.length;
    const averageOrderValue = totalSettledTransactions > 0 ? periodRevenue / totalSettledTransactions : 0;

    // Settlement rate
    const totalTransactions = filteredOrders.length + filteredBookings.length;
    const settlementRate =
      totalTransactions > 0 ? Math.round((totalSettledTransactions / totalTransactions) * 100) : 0;

    return {
      periodRevenue,
      allTimeRevenue,
      totalOrders: filteredOrders.length,
      paidOrders: paidOrders.length,
      pendingOrders: pendingOrders.length,
      dispatchedOrders: dispatchedOrders.length,
      totalBookings: filteredBookings.length,
      pendingApprovalBookings: pendingApprovalBookings.length,
      scheduledBookings: scheduledBookings.length,
      completedBookings: completedBookings.length,
      paidBookings: paidBookings.length,
      totalProducts: products.length,
      activeProducts,
      lowStockProducts,
      outOfStockProducts,
      averageOrderValue,
      settlementRate,
    };
  }, [filteredOrders, filteredBookings, orders, bookings, products]);

  // Inventory Depletion Alerts (Filtered from real Firestore products)
  const inventoryAlerts = useMemo(() => {
    return products
      .filter((p) => (p.stock || 0) <= 10)
      .map((p) => ({
        id: p.id,
        name: p.name,
        sku: p.sku || p.id,
        divisionName: String(p.division || 'mart').toUpperCase(),
        currentStock: p.stock || 0,
        status: (p.stock || 0) === 0 ? 'out_of_stock' : 'low_stock',
        price: p.price || 0,
      }))
      .sort((a, b) => a.currentStock - b.currentStock);
  }, [products]);

  // SKELETON LOADING STATE (Rendered before Firestore records arrive)
  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        {/* Top bar skeleton */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row justify-between gap-4">
          <div className="space-y-2">
            <div className="h-5 bg-slate-200 rounded w-64" />
            <div className="h-3 bg-slate-100 rounded w-96" />
          </div>
          <div className="flex gap-2">
            <div className="h-8 bg-slate-200 rounded w-28" />
            <div className="h-8 bg-slate-200 rounded w-28" />
          </div>
        </div>

        {/* Filter bar skeleton */}
        <div className="h-10 bg-slate-200 rounded-xl w-full max-w-xl" />

        {/* KPI Grid Skeletons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
              <div className="flex justify-between items-center">
                <div className="h-3 bg-slate-200 rounded w-28" />
                <div className="w-8 h-8 bg-slate-100 rounded-xl" />
              </div>
              <div className="h-7 bg-slate-200 rounded w-36" />
              <div className="h-3 bg-slate-100 rounded w-48" />
            </div>
          ))}
        </div>

        {/* Secondary Strip Skeletons */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="bg-white p-4 rounded-xl border border-slate-200 space-y-2">
              <div className="h-3 bg-slate-200 rounded w-20" />
              <div className="h-5 bg-slate-200 rounded w-28" />
            </div>
          ))}
        </div>

        {/* Action Queue Skeleton */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
          <div className="h-4 bg-slate-200 rounded w-48" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-20 bg-slate-100 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ERROR & RETRY STATE
  if (fetchError) {
    return (
      <div className="bg-white p-8 rounded-2xl border border-rose-200 shadow-2xs text-center space-y-4 max-w-xl mx-auto my-12">
        <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
          <AlertCircle className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <h3 className="font-display text-base font-bold text-slate-900">Live Connection Notice</h3>
          <p className="text-xs text-slate-600">{fetchError}</p>
        </div>
        <div className="pt-2">
          <Button
            variant="electric"
            size="sm"
            onClick={handleManualRefresh}
            leftIcon={<RefreshCw className="w-4 h-4" />}
          >
            Retry Connection
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <AdminInlineImageTool />
      {/* Top Banner / Actions Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs">
        <div>
          <div className="flex items-center gap-2.5">
            <span
              className={`inline-block w-2.5 h-2.5 rounded-full ${
                isLiveConnected ? 'bg-emerald-500 animate-pulse' : 'bg-blue-500 animate-pulse'
              }`}
            />
            <h2 className="font-display text-lg font-bold text-slate-900">
              Operations Overview
            </h2>
            <span
              role="status"
              aria-live="polite"
              className={`text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border ${
                isLiveConnected
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-blue-50 text-blue-700 border-blue-200'
              }`}
            >
              {isLiveConnected ? 'Live updates' : 'Connecting'}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Track orders, bookings, and inventory for the selected period.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleManualRefresh}
            isLoading={isRefreshing}
            leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />}
            className="text-xs font-bold"
          >
            Sync Telemetry
          </Button>
          <Button
            variant="electric"
            size="sm"
            onClick={() => onNavigateSection('orders')}
            leftIcon={<ShoppingBag className="w-3.5 h-3.5" />}
            className="text-xs font-bold"
          >
            Fulfillment Queue ({loadingOrders ? '...' : metrics.pendingOrders})
          </Button>
        </div>
      </div>

      {/* Date Filter Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50/80 p-3 rounded-2xl border border-slate-200">
        <div className="flex items-center gap-2">
          <label htmlFor="admin-dashboard-period" className="flex items-center gap-1.5 text-xs font-bold text-slate-500">
            <CalendarRange className="w-3.5 h-3.5 text-blue-600" />
            <span>Period:</span>
          </label>
          <select
            id="admin-dashboard-period"
            value={dateFilter}
            onChange={(event) => setDateFilter(event.target.value as DateFilterType)}
            className="min-w-36 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          >
            <option value="today">Today</option>
            <option value="this_week">This Week</option>
            <option value="this_month">This Month</option>
            <option value="this_year">This Year</option>
            <option value="all">All Time</option>
            <option value="custom">Custom Range</option>
          </select>
        </div>

        {dateFilter === 'custom' && (
          <div className="flex items-center gap-2 text-xs">
            <input
              type="date"
              value={customStartDate}
              onChange={(e) => setCustomStartDate(e.target.value)}
              className="px-2 py-1 bg-white border border-slate-300 rounded-lg text-xs font-mono text-slate-700"
            />
            <span className="text-slate-400 font-bold">→</span>
            <input
              type="date"
              value={customEndDate}
              onChange={(e) => setCustomEndDate(e.target.value)}
              className="px-2 py-1 bg-white border border-slate-300 rounded-lg text-xs font-mono text-slate-700"
            />
          </div>
        )}
      </div>

      {/* Primary KPI Grid (High-Signal database Numbers) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 1. REVENUE */}
        <div
          onClick={() => onNavigateSection('orders')}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs hover:border-blue-400 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Settled Revenue ({String(dateFilter || 'all_time').replace(/_/g, ' ')})
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Banknote className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            {loadingOrders || loadingBookings ? (
              <div className="space-y-2">
                <div className="h-8 w-32 bg-slate-200 rounded animate-pulse" />
                <div className="h-3.5 w-44 bg-slate-100 rounded animate-pulse" />
              </div>
            ) : (
              <>
                <div className="font-mono text-2xl font-bold text-slate-900">
                  {formatCurrency(metrics.periodRevenue)}
                </div>
                <div className="flex items-center gap-1 text-[11px] text-emerald-600 font-semibold mt-1">
                  <TrendingUp className="w-3 h-3" />
                  <span>
                    {metrics.settlementRate}% Settlement Rate ({metrics.paidOrders + metrics.paidBookings} paid records)
                  </span>
                </div>
              </>
            )}
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 font-mono">
            <span>All-Time: {loadingOrders || loadingBookings ? '...' : formatCurrency(metrics.allTimeRevenue)}</span>
            <span className="text-blue-600 font-bold group-hover:underline">Orders & Bookings →</span>
          </div>
        </div>

        {/* 2. ORDERS & AOV */}
        <div
          onClick={() => onNavigateSection('orders')}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs hover:border-blue-400 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Commercial Orders
            </span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            {loadingOrders ? (
              <div className="space-y-2">
                <div className="h-8 w-28 bg-slate-200 rounded animate-pulse" />
                <div className="h-3.5 w-40 bg-slate-100 rounded animate-pulse" />
              </div>
            ) : (
              <>
                <div className="font-mono text-2xl font-bold text-slate-900">
                  {metrics.totalOrders} {metrics.totalOrders === 1 ? 'Order' : 'Orders'}
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-slate-600 mt-1 font-medium">
                  <span className="text-emerald-600 font-bold">{metrics.paidOrders} Settled</span>
                  <span>•</span>
                  <span className="text-blue-600 font-bold">{metrics.dispatchedOrders} Dispatched</span>
                  <span>•</span>
                  <span className="text-amber-600 font-bold">{metrics.pendingOrders} Pending</span>
                </div>
              </>
            )}
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 font-mono">
            <span>AOV: {loadingOrders ? '...' : formatCurrency(metrics.averageOrderValue)}</span>
            <span className="text-blue-600 font-bold group-hover:underline">Manage Orders →</span>
          </div>
        </div>

        {/* 3. BOOKINGS */}
        <div
          onClick={() => onNavigateSection('bookings')}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs hover:border-blue-400 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Service Reservations
            </span>
            <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            {loadingBookings ? (
              <div className="space-y-2">
                <div className="h-8 w-28 bg-slate-200 rounded animate-pulse" />
                <div className="h-3.5 w-40 bg-slate-100 rounded animate-pulse" />
              </div>
            ) : (
              <>
                <div className="font-mono text-2xl font-bold text-slate-900">
                  {metrics.totalBookings} {metrics.totalBookings === 1 ? 'Booking' : 'Bookings'}
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-slate-600 mt-1 font-medium">
                  <span className="text-purple-700 font-bold">{metrics.scheduledBookings} Scheduled</span>
                  <span>•</span>
                  <span className="text-emerald-700 font-bold">{metrics.completedBookings} Delivered</span>
                </div>
              </>
            )}
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 font-mono">
            <span className="text-amber-600 font-bold">Needs Approval: {loadingBookings ? '...' : metrics.pendingApprovalBookings}</span>
            <span className="text-purple-600 font-bold group-hover:underline">Schedule →</span>
          </div>
        </div>

        {/* 4. INVENTORY ALERTS */}
        <div
          onClick={() => onNavigateSection('products')}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs hover:border-rose-400 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-rose-800 uppercase tracking-wider">
              Warehouse Catalog & SKUs
            </span>
            <div className="w-8 h-8 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            {loadingProducts ? (
              <div className="space-y-2">
                <div className="h-8 w-28 bg-slate-200 rounded animate-pulse" />
                <div className="h-3.5 w-40 bg-slate-100 rounded animate-pulse" />
              </div>
            ) : (
              <>
                <div className="font-mono text-2xl font-bold text-slate-900">
                  {metrics.totalProducts} Total SKUs
                </div>
                <div className="text-[11px] text-rose-700 mt-1 font-semibold">
                  {metrics.outOfStockProducts} depleted, {metrics.lowStockProducts} below threshold
                </div>
              </>
            )}
          </div>
          <div className="mt-3 pt-3 border-t border-rose-100 flex items-center justify-between text-[11px] text-rose-800 font-mono font-bold">
            <span>{loadingProducts ? '...' : `${metrics.activeProducts} Active in Store`}</span>
            <span className="group-hover:underline">Inventory →</span>
          </div>
        </div>
      </div>

      {/* Operational Action Queue (Pending Work) */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-blue-600" />
            <h3 className="font-display text-sm font-bold text-slate-900">
              Operational Action Queue (Pending Work)
            </h3>
          </div>
          <span className="text-[11px] text-slate-500 font-mono">
            {isLoading ? (
              <span className="inline-block w-24 h-3 bg-slate-200 rounded animate-pulse" />
            ) : (
              `${metrics.pendingApprovalBookings + metrics.pendingOrders + inventoryAlerts.length} live tasks requiring administrative action`
            )}
          </span>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-xl bg-slate-100 animate-pulse h-18" />
            <div className="p-3.5 rounded-xl bg-slate-100 animate-pulse h-18" />
            <div className="p-3.5 rounded-xl bg-slate-100 animate-pulse h-18" />
          </div>
        ) : metrics.pendingApprovalBookings === 0 && metrics.pendingOrders === 0 && inventoryAlerts.length === 0 ? (
          <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 flex items-center gap-3 text-emerald-800 text-xs">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>All operational queues are clear. No pending booking approvals, dispatch delays, or inventory depletions.</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* Action 1: Booking Approvals */}
            <div className="p-3.5 rounded-xl bg-purple-50/60 border border-purple-200/80 flex items-center justify-between gap-3">
              <div>
                <span className="font-bold text-purple-950 text-xs block">
                  {metrics.pendingApprovalBookings} Booking Approvals
                </span>
                <p className="text-[11px] text-purple-800 mt-0.5">
                  Client reservations awaiting production confirmation.
                </p>
              </div>
              <Button
                variant="electric"
                size="sm"
                onClick={() => onNavigateSection('bookings')}
                className="shrink-0 text-xs h-7 px-2.5"
              >
                Review
              </Button>
            </div>

            {/* Action 2: Courier Dispatches */}
            <div className="p-3.5 rounded-xl bg-blue-50/60 border border-blue-200/80 flex items-center justify-between gap-3">
              <div>
                <span className="font-bold text-blue-950 text-xs block">
                  {metrics.pendingOrders} Orders to Dispatch
                </span>
                <p className="text-[11px] text-blue-800 mt-0.5">
                  Physical mart shipments awaiting carrier fulfillment.
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onNavigateSection('orders')}
                className="shrink-0 text-xs h-7 px-2.5 text-blue-700 border-blue-300 hover:bg-blue-100"
              >
                Dispatch
              </Button>
            </div>

            {/* Action 3: Inventory Restock */}
            <div className="p-3.5 rounded-xl bg-rose-50/60 border border-rose-200/80 flex items-center justify-between gap-3">
              <div>
                <span className="font-bold text-rose-950 text-xs block">
                  {inventoryAlerts.length} Low-Stock Alerts
                </span>
                <p className="text-[11px] text-rose-800 mt-0.5">
                  Products fallen below safety inventory replenishment limits.
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onNavigateSection('products')}
                className="shrink-0 text-xs h-7 px-2.5 text-rose-700 border-rose-300 hover:bg-rose-100"
              >
                Restock
              </Button>
            </div>
          </div>
        )}
      </div>

    </div>
  );
};

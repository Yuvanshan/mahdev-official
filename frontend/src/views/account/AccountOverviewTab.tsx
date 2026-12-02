import React from 'react';
import {
  ShoppingBag,
  Calendar,
  CreditCard,
  FileText,
  ArrowRight,
  ShieldCheck,
  Building,
  Sparkles,
  Clock,
  CheckCircle2,
  ExternalLink,
  ChevronRight,
  User,
  Plus,
} from 'lucide-react';
import { CustomerUser } from '../../types/customer';
import { Avatar } from '../../components/account/Avatar';
import { Order } from '../../types/order';
import { Booking } from '../../types/booking';
import { PaymentTransaction } from '../../types/payment';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { formatCurrency } from '../../utils/currency';

interface AccountOverviewTabProps {
  user: CustomerUser;
  orders: Order[];
  bookings: Booking[];
  transactions: PaymentTransaction[];
  isSws?: boolean;
  onNavigate: (path: string) => void;
  onSelectTab: (tab: string) => void;
}

export const AccountOverviewTab: React.FC<AccountOverviewTabProps> = ({
  user,
  orders,
  bookings,
  transactions,
  isSws = false,
  onNavigate,
  onSelectTab,
}) => {
  const paidOrdersCount = orders.filter((o) => o.paymentStatus === 'paid').length;
  const pendingOrdersCount = orders.filter((o) => o.paymentStatus !== 'paid').length;
  const activeBookingsCount = bookings.filter(
    (b) => b.status === 'confirmed' || b.status === 'scheduled' || b.status === 'in_progress'
  ).length;

  const totalSpent = orders
    .filter((o) => o.paymentStatus === 'paid')
    .reduce((sum, o) => sum + o.total, 0);

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="account-page__dark-panel p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-blue-950 text-white relative overflow-hidden shadow-xl">
        <div className="absolute right-0 top-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <Avatar
              name={user.fullName}
              email={user.email}
              src={user.avatarUrl}
              className="w-16 h-16 rounded-2xl border-2 border-white/20 shadow-md"
              textClassName="font-display text-xl"
            />
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-display text-xl font-bold text-white">
                  Welcome back, {user.fullName}
                </h2>
                {user.corporateTier && (
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
                    {user.corporateTier}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-300">
                {user.company ? `${user.company} • ` : ''}
                {user.email} • Customer ID: <span className="font-mono text-blue-300">{user.customerCode || user.id}</span>
              </p>
              <p className="text-[11px] text-slate-400">
                Member since {new Date(user.createdAt).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            {!isSws && (
              <Button
                variant="electric"
                size="sm"
                onClick={() => onNavigate('/mart')}
                leftIcon={<ShoppingBag className="w-3.5 h-3.5" />}
                className="text-xs font-bold"
              >
                Shop Mahdev Mart
              </Button>
            )}
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onNavigate(isSws ? '/services' : '/book')}
              leftIcon={<Plus className="w-3.5 h-3.5" />}
              className="account-page__explore-button text-xs font-bold"
            >
              {isSws ? 'Explore event services' : 'Book Service'}
            </Button>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onSelectTab('orders')}
          className="group min-h-28 w-full rounded-2xl border border-slate-200/90 bg-white p-5 text-left shadow-xs transition-all hover:shadow-md active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b0f1a] focus-visible:ring-offset-2"
        >
          <span className="mb-2 flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">Total Orders</span>
            <span className="rounded-xl bg-blue-50 p-2 text-blue-600 transition-colors group-hover:bg-blue-600 group-hover:text-white">
              <ShoppingBag className="w-4 h-4" />
            </span>
          </span>
          <span className="block font-display text-2xl font-bold text-slate-900">{orders.length}</span>
          <span className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
            <span className="text-emerald-600 font-bold">{paidOrdersCount} Settled</span>
            {pendingOrdersCount > 0 && (
              <span className="text-amber-600 font-bold">• {pendingOrdersCount} Pending</span>
            )}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('bookings')}
          className="group min-h-28 w-full rounded-2xl border border-slate-200/90 bg-white p-5 text-left shadow-xs transition-all hover:shadow-md active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b0f1a] focus-visible:ring-offset-2"
        >
          <span className="mb-2 flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">Service Bookings</span>
            <span className="rounded-xl bg-purple-50 p-2 text-purple-600 transition-colors group-hover:bg-purple-600 group-hover:text-white">
              <Calendar className="w-4 h-4" />
            </span>
          </span>
          <span className="block font-display text-2xl font-bold text-slate-900">{bookings.length}</span>
          <span className="mt-1 block text-xs text-slate-500">
            <span className="text-purple-600 font-bold">{activeBookingsCount} Active / Scheduled</span>
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('payments')}
          className="group min-h-28 w-full rounded-2xl border border-slate-200/90 bg-white p-5 text-left shadow-xs transition-all hover:shadow-md active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b0f1a] focus-visible:ring-offset-2"
        >
          <span className="mb-2 flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">Total Spend</span>
            <span className="rounded-xl bg-emerald-50 p-2 text-emerald-600 transition-colors group-hover:bg-emerald-600 group-hover:text-white">
              <CreditCard className="w-4 h-4" />
            </span>
          </span>
          <span className="block font-mono text-2xl font-bold text-slate-900">{formatCurrency(totalSpent, 'LKR')}</span>
          <span className="mt-1 block text-xs text-slate-500">
            <span className="text-slate-600">Across {orders.length} transaction orders</span>
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('invoices')}
          className="group min-h-28 w-full rounded-2xl border border-slate-200/90 bg-white p-5 text-left shadow-xs transition-all hover:shadow-md active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b0f1a] focus-visible:ring-offset-2"
        >
          <span className="mb-2 flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">Available Invoices</span>
            <span className="rounded-xl bg-amber-50 p-2 text-amber-600 transition-colors group-hover:bg-amber-600 group-hover:text-white">
              <FileText className="w-4 h-4" />
            </span>
          </span>
          <span className="block font-display text-2xl font-bold text-slate-900">{orders.length}</span>
          <span className="mt-1 block text-xs text-slate-500">
            <span className="text-amber-700 font-semibold">Instant PDF receipts</span>
          </span>
        </button>
      </div>

      {/* Two Column Section: Recent Orders & Upcoming Bookings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders Card */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-blue-600" />
              <h3 className="font-display text-sm font-bold text-slate-900">Recent Orders</h3>
            </div>
            <button
              onClick={() => onSelectTab('orders')}
              className="text-xs font-bold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 cursor-pointer"
            >
              <span>View All ({orders.length})</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {orders.length === 0 ? (
            <div className="py-8 text-center space-y-2">
              <ShoppingBag className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-xs text-slate-500">No orders placed under this account yet.</p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onNavigate(isSws ? '/services' : '/mart')}
                className="text-xs mt-2"
              >
                {isSws ? 'Explore event services' : 'Start Shopping'}
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {orders.slice(0, 3).map((order) => (
                <button
                  type="button"
                  key={order.id}
                  onClick={() => onNavigate(`/order/${order.id}`)}
                  className="group flex min-h-16 w-full items-center justify-between rounded-2xl border border-slate-200/80 bg-slate-50 p-3.5 text-left transition-all hover:bg-blue-50/40 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b0f1a] focus-visible:ring-offset-2"
                >
                  <span className="space-y-1">
                    <span className="flex items-center gap-2">
                      <span className="font-mono font-bold text-xs text-slate-900 group-hover:text-blue-600">
                        {order.id}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                          order.paymentStatus === 'paid'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {order.paymentStatus.toUpperCase()}
                      </span>
                    </span>
                    <span className="block text-xs text-slate-500">
                      {order.totalQuantity} items • Placed on{' '}
                      {new Date(order.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                    </span>
                  </span>

                  <span className="text-right">
                    <span className="block font-mono text-xs font-bold text-slate-900">
                      {formatCurrency(order.total, 'LKR')}
                    </span>
                    <span className="text-[11px] text-blue-600 font-semibold group-hover:underline">
                      View Receipt →
                    </span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming Bookings Card */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-purple-600" />
              <h3 className="font-display text-sm font-bold text-slate-900">Service Bookings</h3>
            </div>
            <button
              onClick={() => onSelectTab('bookings')}
              className="text-xs font-bold text-purple-600 hover:text-purple-700 inline-flex items-center gap-1 cursor-pointer"
            >
              <span>View All ({bookings.length})</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {bookings.length === 0 ? (
            <div className="py-8 text-center space-y-2">
              <Calendar className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-xs text-slate-500">No active bookings under this account.</p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onNavigate('/book')}
                className="text-xs mt-2"
              >
                Book a Service
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {bookings.slice(0, 3).map((b) => (
                <button
                  type="button"
                  key={b.id}
                  onClick={() => onSelectTab('bookings')}
                  className="group flex min-h-16 w-full items-center justify-between rounded-2xl border border-slate-200/80 bg-slate-50 p-3.5 text-left transition-all hover:bg-purple-50/40 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b0f1a] focus-visible:ring-offset-2"
                >
                  <span className="space-y-1">
                    <span className="flex items-center gap-2">
                      <span className="font-bold text-xs text-slate-900 group-hover:text-purple-600 truncate max-w-[180px]">
                        {b.serviceName}
                      </span>
                      <span className="rounded-full bg-purple-100 px-2 py-0.5 text-[11px] font-bold text-purple-800">
                        {b.status.toUpperCase()}
                      </span>
                    </span>
                    <span className="block text-xs text-slate-500">
                      📅 {b.date} • {b.divisionName}
                    </span>
                  </span>

                  <span className="text-right">
                    <span className="block font-mono text-xs font-bold text-slate-900">
                      {formatCurrency(b.price, 'LKR')}
                    </span>
                    <span className="text-[11px] font-mono text-slate-400">{b.id}</span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

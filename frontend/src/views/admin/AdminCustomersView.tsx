import React, { useState, useEffect } from 'react';
import {
  Users,
  Search,
  Mail,
  Phone,
  Calendar,
  ShoppingBag,
  ShieldCheck,
  Building,
  CheckCircle2,
  XCircle,
  Eye,
  ExternalLink,
  Banknote,
  Clock,
  Sparkles,
  Award,
  CreditCard,
  Layers,
  MapPin,
  MessageSquare,
  Send,
  UserCheck,
  TrendingUp,
  Trash2,
  Copy,
  Plus,
  MessageCircle,
  Loader2,
} from 'lucide-react';
import { authService } from '../../services/authService';
import { orderService } from '../../services/orderService';
import { bookingService } from '../../services/bookingService';
import { CustomerUser } from '../../types/customer';
import { Order } from '../../types/order';
import { Booking } from '../../types/booking';
import { Button } from '../../components/ui/Button';
import { AdminToast, ToastMessage } from '../../components/admin/AdminToast';
import { AdminModal } from '../../components/admin/AdminModal';
import { AdminConfirmDialog } from '../../components/admin/AdminConfirmDialog';
import { formatCurrency } from '../../utils/currency';
import { DIVISIONS } from '../../config/divisions';
import {
  createConfirmation,
  logWhatsAppShare,
  sendConfirmationLink,
  type OrderConfirmation,
} from '../../services/orderConfirmationService';

type CrmDivisionId = Booking['divisionId'];
type CrmBookingType = 'event' | 'photography' | 'travel' | 'it_service' | 'other';
const CRM_DIVISIONS: Record<CrmDivisionId, string> = {
  sws: DIVISIONS.sws.name,
  u1: DIVISIONS.u1.name,
  travels: DIVISIONS.travels.name,
  it: DIVISIONS.it.name,
  consulting: 'Mahdev Consulting',
  other: 'Other',
};

interface CrmBookingForm {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerCompany: string;
  title: string;
  divisionId: CrmDivisionId;
  bookingType: CrmBookingType;
  eventDate: string;
  eventTime: string;
  venue: string;
  notes: string;
  price: string;
  advanceAmount: string;
}

const emptyCrmBookingForm = (customer?: CustomerUser): CrmBookingForm => ({
  customerName: customer?.fullName || '',
  customerEmail: customer?.email || '',
  customerPhone: customer?.phone || '',
  customerCompany: customer?.company || '',
  title: '',
  divisionId: 'sws',
  bookingType: 'event',
  eventDate: '',
  eventTime: '',
  venue: '',
  notes: '',
  price: '',
  advanceAmount: '0',
});

/** Date text for the customer details card; returns the raw text when it is not a valid date. */
const formatDetailDate = (value?: string) => {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

export const AdminCustomersView: React.FC = () => {
  const [customers, setCustomers] = useState<CustomerUser[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerUser | null>(null);
  const [activeTab, setActiveTab] = useState<'profile' | 'orders' | 'bookings' | 'payments' | 'activity'>('profile');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [customerToDelete, setCustomerToDelete] = useState<CustomerUser | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Customer Orders & Bookings
  const [customerOrders, setCustomerOrders] = useState<Order[]>([]);
  const [customerBookings, setCustomerBookings] = useState<Booking[]>([]);

  // CRM Note state
  const [newCrmNote, setNewCrmNote] = useState('');
  const [crmNotes, setCrmNotes] = useState<Record<string, { id: string; author: string; text: string; date: string }[]>>({});
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [bookingForm, setBookingForm] = useState<CrmBookingForm>(() => emptyCrmBookingForm());
  const [bookingFormError, setBookingFormError] = useState('');
  const [createdConfirmation, setCreatedConfirmation] = useState<OrderConfirmation | null>(null);
  const [isCreatingBooking, setIsCreatingBooking] = useState(false);
  const [isSendingBookingLink, setIsSendingBookingLink] = useState(false);

  const addToast = (type: ToastMessage['type'], title: string, message: string) => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const loadCustomers = async () => {
    try {
      setCustomers(await authService.getAllCustomers());
    } catch (error) {
      console.error('[AdminCustomers] Could not load customer records from the database:', error);
      addToast('error', 'Customers Unavailable', 'Could not load customers from the database.');
    }
  };

  useEffect(() => {
    void loadCustomers();
  }, []);

  const handleDeleteCustomer = async () => {
    const customer = customerToDelete;
    setCustomerToDelete(null);
    if (!customer) return;
    setDeletingId(customer.id);
    try {
      const warning = await authService.deleteCustomer(customer.id);
      setCustomers((prev) => prev.filter((c) => c.id !== customer.id));
      if (selectedCustomer?.id === customer.id) setSelectedCustomer(null);
      if (warning) addToast('warning', 'Customer Partly Deleted', warning);
      else addToast('success', 'Customer Deleted', `${customer.fullName} (${customer.customerCode || customer.id}) was deleted. Their orders and bookings are kept.`);
    } catch (error) {
      addToast('error', 'Delete Failed', error instanceof Error ? error.message : 'The customer could not be deleted.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleOpenCustomer = (customer: CustomerUser) => {
    setSelectedCustomer(customer);
    setActiveTab('profile');

    // Load customer-specific orders & bookings
    const orders = orderService.getOrdersByEmail(customer.email);
    setCustomerOrders(orders);

    const bookings = bookingService.getAllBookings().filter(
      (b) => b.customer.email.toLowerCase() === customer.email.toLowerCase()
    );
    setCustomerBookings(bookings);
  };

  const handleAddCrmNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer || !newCrmNote.trim()) return;

    const noteObj = {
      id: Date.now().toString(),
      author: 'Operations CRM Lead',
      text: newCrmNote.trim(),
      date: new Date().toISOString(),
    };
    setCrmNotes((prev) => ({
      ...prev,
      [selectedCustomer.id]: [noteObj, ...(prev[selectedCustomer.id] || [])],
    }));
    addToast('success', 'CRM Note Logged', `Note recorded for ${selectedCustomer.fullName}.`);
    setNewCrmNote('');
  };

  const openBookingModal = (customer?: CustomerUser) => {
    if (customer) setSelectedCustomer(null);
    setBookingForm(emptyCrmBookingForm(customer));
    setBookingFormError('');
    setCreatedConfirmation(null);
    setIsBookingModalOpen(true);
  };

  const handleCreateCrmBooking = async (event: React.FormEvent) => {
    event.preventDefault();
    setBookingFormError('');
    const total = Number(bookingForm.price);
    const advance = Number(bookingForm.advanceAmount);
    if (!Number.isFinite(total) || total < 0 || !Number.isFinite(advance) || advance < 0 || advance > total) {
      setBookingFormError('Enter a valid booking total and an advance no greater than the total.');
      return;
    }
    setIsCreatingBooking(true);
    try {
      const confirmation = await createConfirmation({
          confirmationType: 'crm_booking',
          bookingType: bookingForm.bookingType,
          title: bookingForm.title.trim(),
          divisionId: bookingForm.divisionId,
          divisionName: CRM_DIVISIONS[bookingForm.divisionId],
          customerName: bookingForm.customerName.trim(),
          customerEmail: bookingForm.customerEmail.trim().toLowerCase(),
          customerPhone: bookingForm.customerPhone.trim(),
          customerCompany: bookingForm.customerCompany.trim(),
          designImages: [],
          items: [{
            name: bookingForm.title.trim(),
            description: bookingForm.notes.trim(),
            quantity: 1,
            unitPrice: total,
          }],
          eventDate: bookingForm.eventDate,
          eventTime: bookingForm.eventTime.trim(),
          venue: bookingForm.venue.trim(),
          notes: bookingForm.notes.trim(),
          discount: 0,
          deliveryFee: 0,
          advanceAmount: advance,
          expiresInDays: 14,
        });
      setCreatedConfirmation(confirmation);
      addToast('success', 'Booking Link Created', 'The booking will be added to the customer account after they confirm.');
    } catch (error) {
      setBookingFormError(error instanceof Error ? error.message : 'The booking link could not be created.');
    } finally {
      setIsCreatingBooking(false);
    }
  };

  const copyBookingLink = async () => {
    if (!createdConfirmation) return;
    try {
      await navigator.clipboard.writeText(createdConfirmation.shareUrl);
      addToast('success', 'Link Copied', 'The booking confirmation link is ready to share.');
    } catch (error) {
      console.error('[AdminCustomers] Could not copy booking link:', error);
      addToast('error', 'Copy Failed', 'The link could not be copied. Select and copy it from the field.');
    }
  };

  const emailBookingLink = async () => {
    if (!createdConfirmation) return;
    setIsSendingBookingLink(true);
    try {
      const result = await sendConfirmationLink(createdConfirmation.id);
      if (result.email?.delivered) {
        addToast('success', 'Booking Link Emailed', `Confirmation link sent to ${createdConfirmation.customerEmail}.`);
      } else {
        addToast('warning', 'Email Not Sent', result.email?.notice || 'The confirmation email could not be delivered. Copy the link to share it manually.');
      }
    } catch (error) {
      addToast('error', 'Email Failed', error instanceof Error ? error.message : 'The confirmation email could not be sent.');
    } finally {
      setIsSendingBookingLink(false);
    }
  };

  const shareBookingLinkOnWhatsApp = async () => {
    if (!createdConfirmation) return;
    const message = `Hello ${createdConfirmation.customerName.split(' ')[0]}, please review and confirm your ${createdConfirmation.title} booking here: ${createdConfirmation.shareUrl}`;
    const phone = createdConfirmation.customerPhone.replace(/[^\d]/g, '');
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
    try {
      await logWhatsAppShare(createdConfirmation.id, 'link');
    } catch (error) {
      console.error('[AdminCustomers] Could not record WhatsApp booking share:', error);
      addToast('warning', 'Share Not Recorded', 'WhatsApp opened, but the share could not be added to the booking history.');
    }
  };

  const filteredCustomers = customers.filter((c) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      c.fullName?.toLowerCase().includes(q) ||
      c.customerCode?.toLowerCase().includes(q) ||
      c.id.toLowerCase().includes(q) ||
      c.email?.toLowerCase().includes(q) ||
      c.company?.toLowerCase().includes(q) ||
      c.phone?.toLowerCase().includes(q) ||
      c.corporateTier?.toLowerCase().includes(q)
    );
  });

  // Calculate stats for customer
  const calculateCustomerLtv = (email: string) => {
    const orders = orderService.getOrdersByEmail(email);
    const bookings = bookingService.getAllBookings().filter(
      (b) => b.customer.email.toLowerCase() === email.toLowerCase()
    );
    const orderSum = orders.filter((o) => o.paymentStatus === 'paid').reduce((s, o) => s + o.total, 0);
    const bookingSum = bookings.filter((b) => b.paymentStatus === 'paid' || b.paymentStatus === 'deposit_paid').reduce((s, b) => s + b.price, 0);
    return orderSum + bookingSum;
  };

  return (
    <div className="space-y-6">
      <AdminToast toasts={toasts} onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs">
        <div>
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-600" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              Customer CRM & Client Dossiers ({customers.length})
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Holistic client accounts, corporate tier memberships, unified order histories, reservation logs, and lifetime value analytics.
          </p>
        </div>
        <Button variant="primary" onClick={() => openBookingModal()} className="shrink-0">
          <Plus className="w-4 h-4 mr-1.5" />
          Add customer & assign booking
        </Button>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search customers by name, customer ID, email, company, tier..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          />
        </div>
      </div>

      {/* Customers Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[10px] font-mono font-bold">
              <tr>
                <th className="p-4">Customer & Account</th>
                <th className="p-4">Corporate Entity</th>
                <th className="p-4">Tier / Loyalty</th>
                <th className="p-4">Contact Info</th>
                <th className="p-4">Est. Lifetime Value (LTV)</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500">
                    No customers found matching filter.
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((cust) => {
                  const ltv = calculateCustomerLtv(cust.email);
                  return (
                    <tr key={cust.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          {cust.avatarUrl ? (
                            <img
                              src={cust.avatarUrl}
                              alt={cust.fullName}
                              className="w-9 h-9 rounded-full object-cover border border-slate-200"
                            />
                          ) : (
                            <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-800 font-bold flex items-center justify-center text-xs">
                              {cust.fullName.slice(0, 2).toUpperCase()}
                            </div>
                          )}
                          <div>
                            <span className="font-bold text-slate-900 block">{cust.fullName}</span>
                            {cust.customerCode && (
                              <span className="text-[11px] text-blue-700 font-mono font-bold block">{cust.customerCode}</span>
                            )}
                            {/* The original ID is kept: orders, bookings and sign-in still use it. */}
                            <span className="text-[10px] text-slate-400 font-mono" title="Original customer ID">{cust.id}</span>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        {cust.company ? (
                          <span className="font-semibold text-slate-800 flex items-center gap-1">
                            <Building className="w-3.5 h-3.5 text-blue-600" />
                            {cust.company}
                          </span>
                        ) : (
                          <span className="text-slate-400 italic">Individual Consumer</span>
                        )}
                      </td>
                      <td className="p-4">
                        {cust.corporateTier ? (
                          <span className="bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 w-fit">
                            <Award className="w-3 h-3 text-amber-600" />
                            {cust.corporateTier}
                          </span>
                        ) : (
                          <span className="bg-slate-100 text-slate-600 text-[10px] font-semibold px-2 py-0.5 rounded-full">
                            Standard
                          </span>
                        )}
                      </td>
                      <td className="p-4">
                        <span className="font-mono text-slate-800 block text-[11px]">{cust.email}</span>
                        <span className="font-mono text-slate-500 block text-[10px]">{cust.phone}</span>
                      </td>
                      <td className="p-4 font-mono font-bold text-emerald-600 text-sm">
                        {formatCurrency(ltv)}
                      </td>
                      <td className="p-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleOpenCustomer(cust)}
                            className="h-8 px-2.5 text-xs text-blue-600 hover:bg-blue-50 font-semibold"
                          >
                            <Eye className="w-3.5 h-3.5 mr-1" />
                            View Dossier
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCustomerToDelete(cust)}
                            disabled={deletingId === cust.id}
                            aria-label={`Delete customer ${cust.fullName}`}
                            className="h-8 px-2.5 text-xs text-rose-600 border-rose-200 hover:bg-rose-50 font-semibold"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AdminConfirmDialog
        isOpen={!!customerToDelete}
        title="Delete customer"
        message={`Permanently delete ${customerToDelete?.fullName || 'this customer'}'s profile and sign-in account? Their orders, bookings and payments are kept. This cannot be undone.`}
        itemIdentifier={customerToDelete ? customerToDelete.customerCode || customerToDelete.id : undefined}
        confirmLabel="Delete customer"
        // A hard delete only: there is no soft-delete for customer accounts.
        allowSoftDelete={false}
        isCurrentlyDeleted
        requireKeywordConfirm
        onConfirm={() => void handleDeleteCustomer()}
        onCancel={() => setCustomerToDelete(null)}
      />

      <AdminModal
        isOpen={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
        title={createdConfirmation ? 'Share booking confirmation' : 'Add customer & assign booking'}
        subtitle="The customer creates or signs into their account when they confirm."
        maxWidth="2xl"
      >
        {createdConfirmation ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
              Booking link created. The booking will be added to the customer account after they confirm.
            </div>
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">Confirmation link</span>
              <input
                readOnly
                value={createdConfirmation.shareUrl}
                onFocus={(event) => event.currentTarget.select()}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700"
              />
            </label>
            <div className="grid gap-2 sm:grid-cols-3">
              <Button variant="outline" onClick={() => void copyBookingLink()}>
                <Copy className="mr-1.5 h-4 w-4" /> Copy link
              </Button>
              <Button variant="outline" disabled={isSendingBookingLink} onClick={() => void emailBookingLink()}>
                {isSendingBookingLink ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Mail className="mr-1.5 h-4 w-4" />}
                Email customer
              </Button>
              <Button variant="outline" onClick={() => void shareBookingLinkOnWhatsApp()}>
                <MessageCircle className="mr-1.5 h-4 w-4" /> WhatsApp
              </Button>
            </div>
            <p className="text-xs text-slate-500">
              This link expires in 14 days. New customers will set a password, provide their NIC and address, and accept the terms before confirming.
            </p>
          </div>
        ) : (
          <form onSubmit={(event) => void handleCreateCrmBooking(event)} className="space-y-5">
            <p className="rounded-xl border border-blue-100 bg-blue-50 p-3 text-xs leading-relaxed text-blue-900">
              Enter the customer and booking details. The booking is created in their account only after they confirm the secure link.
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="space-y-1.5">
                <span className="text-xs font-semibold text-slate-700">Customer name *</span>
                <input required maxLength={100} value={bookingForm.customerName} onChange={(event) => setBookingForm({ ...bookingForm, customerName: event.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              </label>
              <label className="space-y-1.5">
                <span className="text-xs font-semibold text-slate-700">Email *</span>
                <input required type="email" maxLength={254} value={bookingForm.customerEmail} onChange={(event) => setBookingForm({ ...bookingForm, customerEmail: event.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              </label>
              <label className="space-y-1.5">
                <span className="text-xs font-semibold text-slate-700">Phone (include country code) *</span>
                <input required type="tel" maxLength={32} placeholder="+94 77 123 4567" value={bookingForm.customerPhone} onChange={(event) => setBookingForm({ ...bookingForm, customerPhone: event.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              </label>
              <label className="space-y-1.5">
                <span className="text-xs font-semibold text-slate-700">Company (optional)</span>
                <input maxLength={160} value={bookingForm.customerCompany} onChange={(event) => setBookingForm({ ...bookingForm, customerCompany: event.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              </label>
            </div>
            <div className="border-t border-slate-100 pt-4">
              <h4 className="mb-3 text-sm font-bold text-slate-900">Booking details</h4>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="space-y-1.5 sm:col-span-2">
                  <span className="text-xs font-semibold text-slate-700">Booking title / service *</span>
                  <input required maxLength={140} value={bookingForm.title} onChange={(event) => setBookingForm({ ...bookingForm, title: event.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                </label>
                <label className="space-y-1.5">
                  <span className="text-xs font-semibold text-slate-700">Division</span>
                  <select value={bookingForm.divisionId} onChange={(event) => setBookingForm({ ...bookingForm, divisionId: event.target.value as CrmDivisionId })} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm">
                    {Object.entries(CRM_DIVISIONS).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
                  </select>
                </label>
                <label className="space-y-1.5">
                  <span className="text-xs font-semibold text-slate-700">Booking type</span>
                  <select value={bookingForm.bookingType} onChange={(event) => setBookingForm({ ...bookingForm, bookingType: event.target.value as CrmBookingType })} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm">
                    <option value="event">Event</option>
                    <option value="photography">Photography</option>
                    <option value="travel">Travel</option>
                    <option value="it_service">IT service</option>
                    <option value="other">Other</option>
                  </select>
                </label>
                <label className="space-y-1.5">
                  <span className="text-xs font-semibold text-slate-700">Date</span>
                  <input type="date" value={bookingForm.eventDate} onChange={(event) => setBookingForm({ ...bookingForm, eventDate: event.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                </label>
                <label className="space-y-1.5">
                  <span className="text-xs font-semibold text-slate-700">Time</span>
                  <input maxLength={60} value={bookingForm.eventTime} onChange={(event) => setBookingForm({ ...bookingForm, eventTime: event.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                </label>
                <label className="space-y-1.5 sm:col-span-2">
                  <span className="text-xs font-semibold text-slate-700">Venue / location</span>
                  <input maxLength={300} value={bookingForm.venue} onChange={(event) => setBookingForm({ ...bookingForm, venue: event.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                </label>
                <label className="space-y-1.5">
                  <span className="text-xs font-semibold text-slate-700">Total (LKR) *</span>
                  <input required type="number" min="0" step="0.01" value={bookingForm.price} onChange={(event) => setBookingForm({ ...bookingForm, price: event.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                </label>
                <label className="space-y-1.5">
                  <span className="text-xs font-semibold text-slate-700">Advance (LKR)</span>
                  <input required type="number" min="0" step="0.01" value={bookingForm.advanceAmount} onChange={(event) => setBookingForm({ ...bookingForm, advanceAmount: event.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                </label>
                <label className="space-y-1.5 sm:col-span-2">
                  <span className="text-xs font-semibold text-slate-700">Booking notes</span>
                  <textarea rows={3} maxLength={2000} value={bookingForm.notes} onChange={(event) => setBookingForm({ ...bookingForm, notes: event.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                </label>
              </div>
            </div>
            {bookingFormError && <p role="alert" className="text-sm text-rose-700">{bookingFormError}</p>}
            <div className="flex justify-end">
              <Button type="submit" disabled={isCreatingBooking}>
                {isCreatingBooking ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />}
                Create booking link
              </Button>
            </div>
          </form>
        )}
      </AdminModal>

      {/* Comprehensive Customer Dossier Modal */}
      {selectedCustomer && (
        <AdminModal
          isOpen={!!selectedCustomer}
          onClose={() => setSelectedCustomer(null)}
          title={`Client Dossier: ${selectedCustomer.fullName}${selectedCustomer.customerCode ? ` (${selectedCustomer.customerCode})` : ""}`}
          subtitle={`${selectedCustomer.company ? `${selectedCustomer.company} • ` : ''}${selectedCustomer.accountType.toUpperCase()} ACCOUNT`}
          maxWidth="4xl"
        >
          <div className="space-y-5 text-xs text-slate-700">
            {/* Top Navigation Tabs */}
            <div className="flex border-b border-slate-200 overflow-x-auto gap-2">
              <button
                onClick={() => setActiveTab('profile')}
                className={`pb-2.5 px-3 font-semibold text-xs transition-colors relative whitespace-nowrap cursor-pointer ${
                  activeTab === 'profile'
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                Profile & Dossier
              </button>
              <button
                onClick={() => setActiveTab('orders')}
                className={`pb-2.5 px-3 font-semibold text-xs transition-colors relative whitespace-nowrap cursor-pointer ${
                  activeTab === 'orders'
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                Commercial Orders ({customerOrders.length})
              </button>
              <button
                onClick={() => setActiveTab('bookings')}
                className={`pb-2.5 px-3 font-semibold text-xs transition-colors relative whitespace-nowrap cursor-pointer ${
                  activeTab === 'bookings'
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                Service Bookings ({customerBookings.length})
              </button>
              <button
                onClick={() => setActiveTab('payments')}
                className={`pb-2.5 px-3 font-semibold text-xs transition-colors relative whitespace-nowrap cursor-pointer ${
                  activeTab === 'payments'
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                Payments & LTV
              </button>
              <button
                onClick={() => setActiveTab('activity')}
                className={`pb-2.5 px-3 font-semibold text-xs transition-colors relative whitespace-nowrap cursor-pointer ${
                  activeTab === 'activity'
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                Activity Timeline & CRM Notes
              </button>
            </div>

            {/* TAB 1: Profile */}
            {activeTab === 'profile' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Account Basics */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2.5">
                    <span className="font-bold text-slate-900 text-xs block pb-1 border-b border-slate-200">
                      Primary Contact Information
                    </span>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Full Name:</span>
                      <span className="font-bold text-slate-900">{selectedCustomer.fullName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Corporate Email:</span>
                      <span className="font-mono text-slate-900">{selectedCustomer.email}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Direct Phone:</span>
                      <span className="font-mono text-slate-900">{selectedCustomer.phone}</span>
                    </div>
                    {selectedCustomer.company && (
                      <div className="flex justify-between">
                        <span className="text-slate-500">Organization:</span>
                        <span className="font-bold text-blue-600">{selectedCustomer.company}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-slate-500">Account Type:</span>
                      <span className="uppercase font-mono text-[10px] bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded font-bold">
                        {selectedCustomer.accountType}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Corporate Tier:</span>
                      <span className="font-bold text-amber-700">
                        {selectedCustomer.corporateTier || 'Standard Consumer'}
                      </span>
                    </div>
                  </div>

                  {/* Address & Preferences */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2.5">
                    <span className="font-bold text-slate-900 text-xs block pb-1 border-b border-slate-200">
                      Billing & Delivery Address
                    </span>
                    <p className="text-slate-800 leading-relaxed">
                      {selectedCustomer.address?.street || '42 Gregory Road'}
                      {selectedCustomer.address?.apartment ? `, ${selectedCustomer.address.apartment}` : ''}
                      <br />
                      {selectedCustomer.address?.city || 'Colombo'}, {selectedCustomer.address?.country || 'Sri Lanka'}
                      <br />
                      <span className="font-mono text-slate-500 text-[11px]">
                        Postal: {selectedCustomer.address?.postalCode || '00700'}
                      </span>
                    </p>

                    <div className="pt-2 border-t border-slate-200">
                      <span className="font-bold text-slate-900 text-xs block mb-1">Preferences & Security</span>
                      <div className="flex items-center gap-2">
                        <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded">
                          2FA Verified
                        </span>
                        <span className="bg-slate-200 text-slate-700 text-[10px] font-bold px-2 py-0.5 rounded">
                          Currency: {selectedCustomer.preferences?.currency || 'LKR'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Identity details: shown to any signed-in admin, no extra password step. */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2.5 md:col-span-2">
                    <span className="font-bold text-slate-900 text-xs block pb-1 border-b border-slate-200">
                      Identity & Personal Details
                    </span>
                    {[
                      ['NIC Number', selectedCustomer.nic],
                      ['Gender', selectedCustomer.gender ? selectedCustomer.gender.charAt(0).toUpperCase() + selectedCustomer.gender.slice(1) : ''],
                      ['Date of Birth', formatDetailDate(selectedCustomer.dateOfBirth)],
                      ['Customer ID', selectedCustomer.customerCode || selectedCustomer.id],
                      ['Member Since', formatDetailDate(selectedCustomer.createdAt)],
                      ['Last Login', formatDetailDate(selectedCustomer.lastLogin)],
                    ].map(([label, value]) => (
                      <div key={label} className="flex justify-between">
                        <span className="text-slate-500">{label}:</span>
                        <span className="font-mono text-slate-900">{value || 'Not provided'}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: Orders */}
            {activeTab === 'orders' && (
              <div className="space-y-3">
                {customerOrders.length === 0 ? (
                  <p className="text-center py-8 text-slate-400">No physical or digital product orders placed yet.</p>
                ) : (
                  <div className="border border-slate-200 rounded-xl overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-mono text-[10px] uppercase">
                        <tr>
                          <th className="p-3">Order ID</th>
                          <th className="p-3">Date</th>
                          <th className="p-3">Items</th>
                          <th className="p-3">Total Amount</th>
                          <th className="p-3">Status</th>
                          <th className="p-3">Payment</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-medium">
                        {customerOrders.map((o) => (
                          <tr key={o.id} className="hover:bg-slate-50">
                            <td className="p-3 font-mono font-bold text-slate-900">{o.id}</td>
                            <td className="p-3 font-mono text-slate-500">
                              {new Date(o.createdAt).toLocaleDateString()}
                            </td>
                            <td className="p-3">
                              <span className="font-semibold text-slate-800">{o.items[0]?.name}</span>
                              {o.items.length > 1 && (
                                <span className="text-[10px] text-slate-500 ml-1">+{o.items.length - 1} more</span>
                              )}
                            </td>
                            <td className="p-3 font-mono font-bold text-slate-900">{formatCurrency(o.total)}</td>
                            <td className="p-3">
                              <span className="capitalize font-semibold text-[11px] text-slate-700">
                                {String(o.status || 'pending').replace(/_/g, ' ')}
                              </span>
                            </td>
                            <td className="p-3">
                              <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                                o.paymentStatus === 'paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                              }`}>
                                {o.paymentStatus}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: Bookings */}
            {activeTab === 'bookings' && (
              <div className="space-y-3">
                <div className="flex justify-end">
                  <Button variant="outline" size="sm" onClick={() => openBookingModal(selectedCustomer)}>
                    <Plus className="mr-1.5 h-3.5 w-3.5" /> Assign booking
                  </Button>
                </div>
                {customerBookings.length === 0 ? (
                  <p className="text-center py-8 text-slate-400">No service reservations recorded.</p>
                ) : (
                  <div className="border border-slate-200 rounded-xl overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-mono text-[10px] uppercase">
                        <tr>
                          <th className="p-3">Booking ID</th>
                          <th className="p-3">Service</th>
                          <th className="p-3">Reserved Date</th>
                          <th className="p-3">Package / Scope</th>
                          <th className="p-3">Price</th>
                          <th className="p-3">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-medium">
                        {customerBookings.map((b) => (
                          <tr key={b.id} className="hover:bg-slate-50">
                            <td className="p-3 font-mono font-bold text-slate-900">{b.id}</td>
                            <td className="p-3 font-bold text-slate-900">{b.serviceName}</td>
                            <td className="p-3 font-mono text-blue-600 font-semibold">{b.date}</td>
                            <td className="p-3 text-slate-700">{b.packageName}</td>
                            <td className="p-3 font-mono font-bold text-slate-900">{formatCurrency(b.price)}</td>
                            <td className="p-3">
                              <span className="capitalize font-semibold text-[11px] text-slate-700">
                                {b.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: Payments & LTV */}
            {activeTab === 'payments' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-200 text-emerald-950">
                    <span className="text-[10px] uppercase font-bold text-emerald-700 block">Total Lifetime Value</span>
                    <span className="font-mono text-xl font-bold text-emerald-800 mt-1 block">
                      {formatCurrency(calculateCustomerLtv(selectedCustomer.email))}
                    </span>
                  </div>
                  <div className="bg-blue-50 p-4 rounded-xl border border-blue-200 text-blue-950">
                    <span className="text-[10px] uppercase font-bold text-blue-700 block">Total Commercial Transactions</span>
                    <span className="font-mono text-xl font-bold text-blue-800 mt-1 block">
                      {customerOrders.length + customerBookings.length} Orders & Bookings
                    </span>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-slate-800">
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">Member Since</span>
                    <span className="font-mono text-sm font-semibold text-slate-700 mt-2 block">
                      {new Date(selectedCustomer.createdAt || Date.now()).toLocaleDateString('en-US', {
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 5: Activity & CRM Notes */}
            {activeTab === 'activity' && (
              <div className="space-y-4">
                {/* Note Form */}
                <form onSubmit={handleAddCrmNote} className="flex gap-2">
                  <input
                    type="text"
                    value={newCrmNote}
                    onChange={(e) => setNewCrmNote(e.target.value)}
                    placeholder="Add CRM note (e.g. VIP client meeting, custom discount agreement, special requirements)..."
                    className="w-full px-3.5 py-2 border rounded-xl border-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none text-xs bg-slate-50"
                  />
                  <Button variant="electric" size="sm" type="submit" className="shrink-0">
                    <Send className="w-3.5 h-3.5 mr-1" />
                    Save Note
                  </Button>
                </form>

                {/* Timeline & Notes */}
                <div className="space-y-3">
                  <span className="font-bold text-slate-900 text-xs block">Recent Account Activity & Notes</span>

                  {(crmNotes[selectedCustomer.id] || []).map((note) => (
                    <div key={note.id} className="bg-blue-50/60 p-3 rounded-xl border border-blue-200 text-xs space-y-1">
                      <div className="flex items-center justify-between text-[10px] text-blue-700">
                        <span className="font-bold">{note.author}</span>
                        <span className="font-mono">{new Date(note.date).toLocaleString()}</span>
                      </div>
                      <p className="text-slate-800">{note.text}</p>
                    </div>
                  ))}

                  {/* Seed Activities */}
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs space-y-1">
                    <div className="flex items-center justify-between text-[10px] text-slate-500">
                      <span className="font-bold text-slate-700">Authentication Service</span>
                      <span className="font-mono">{new Date(selectedCustomer.lastLogin || Date.now()).toLocaleString()}</span>
                    </div>
                    <p className="text-slate-700">Verified session login via Web Portal.</p>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs space-y-1">
                    <div className="flex items-center justify-between text-[10px] text-slate-500">
                      <span className="font-bold text-slate-700">Registration Event</span>
                      <span className="font-mono">{new Date(selectedCustomer.createdAt || Date.now()).toLocaleDateString()}</span>
                    </div>
                    <p className="text-slate-700">Corporate client profile provisioned and activated.</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </AdminModal>
      )}
    </div>
  );
};

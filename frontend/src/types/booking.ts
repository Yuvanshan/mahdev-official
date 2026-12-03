/**
 * Universal Booking System Types for Mahdev Ecosystem
 * Designed for cross-division services (Events, Photography, Travels, IT, etc.)
 * Firestore & PostgreSQL persistence ready
 */

export type BookingType =
  | 'event'
  | 'photography'
  | 'travel'
  | 'it_service'
  | 'other';

export type BookingStatus =
  | 'pending'
  | 'confirmed'
  | 'scheduled'
  | 'in_progress'
  | 'completed'
  | 'cancelled'
  | 'rejected';

export type PaymentStatus =
  | 'unpaid'
  | 'deposit_paid'
  | 'paid'
  | 'refunded';

export interface CustomerDetails {
  fullName: string;
  email: string;
  phone: string;
  company?: string;
  preferredContactMethod?: 'phone' | 'email' | 'whatsapp';
}

export type LocationType =
  | 'venue'
  | 'studio'
  | 'travel_destination'
  | 'client_premises'
  | 'remote_online';

export interface BookingLocation {
  type: LocationType;
  address: string;
  city?: string;
  venueName?: string;
}

export interface BookingPackageOption {
  id: string;
  sku?: string;
  name: string;
  description: string;
  duration: string;
  price: number;
  currency: string;
  features: string[];
}

export interface BookableServiceItem {
  id: string;
  sku: string;
  name: string;
  bookingType: BookingType;
  divisionId: 'sws' | 'u1' | 'travels' | 'it' | 'consulting' | 'other';
  divisionName: string;
  description: string;
  imageUrl: string;
  locationTypeDefault: LocationType;
  availableTimeSlots: string[];
  maxBookingsPerDay: number;
  packages: BookingPackageOption[];
  leadTimeDays: number;
}

export interface Booking {
  id: string; // e.g. "BK-2026-8941"
  customerId: string;
  divisionId: 'sws' | 'u1' | 'travels' | 'it' | 'consulting' | 'other';
  divisionName: string;
  bookingType: BookingType;
  serviceId: string;
  serviceName: string;
  serviceSku?: string;
  serviceImageUrl?: string;
  packageId: string;
  packageName: string;
  packageSku?: string;
  date: string; // YYYY-MM-DD
  time: string; // e.g. "09:00 AM - 12:00 PM"
  location: BookingLocation;
  customer: CustomerDetails;
  notes: string;
  price: number;
  currency: string;
  paymentStatus: PaymentStatus;
  status: BookingStatus;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
  adminNotes?: string;
  rejectionReason?: string;
  cancellationReason?: string;
  /**
   * 'design_confirmation' when created from an admin design confirmation link;
   * 'online_booking' when the customer used "Book online".
   */
  source?: string;
  /** What was booked online: a service, a gallery design or a product. */
  itemKind?: 'service' | 'gallery' | 'product' | 'rental';
  confirmationId?: string;
  designTitle?: string;
  designImages?: string[];
  /** Itemised decoration details; `price` is the total after discount and fees. */
  lineItems?: BookingLineItem[];
  /** Admin-only costs for internal tracking; never included in customer booking views. */
  internalCosts?: BookingInternalCost[];
  subtotal?: number;
  discount?: number;
  couponCode?: string;
  deliveryFee?: number;
  /** Advance the customer pays to reserve the date. */
  advanceAmount?: number;
  /** Sum of `payments`; the balance is `price - amountPaid`. */
  amountPaid?: number;
  payments?: BookingPaymentRecord[];
  /** Bank transfer slips the customer uploaded; added by the server only. */
  paymentSlips?: BookingPaymentSlip[];
  invoiceNumber?: string;
  /** Terms or notes from the admin, shown to the customer and on the invoice. */
  termsNotes?: string;
  /** Changes made by the admin that the customer sees in their account Alerts. */
  customerUpdates?: BookingCustomerUpdate[];
}

export interface BookingCustomerUpdate {
  id: string;
  /** ISO time of the change. */
  at: string;
  title: string;
  message: string;
}

export interface BookingLineItem {
  name: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface BookingInternalCost {
  id: string;
  description: string;
  amount: number;
  addedAt: string;
  addedBy?: string;
}

export type BookingPaymentKind = 'advance' | 'balance' | 'other';

export interface BookingPaymentRecord {
  id: string;
  kind: BookingPaymentKind;
  amount: number;
  method: string;
  note?: string;
  /** ISO date the money was received. */
  paidAt: string;
  recordedBy?: string;
}

export type BookingPaymentSlipStatus = 'submitted' | 'accepted' | 'rejected';

/** A transfer slip uploaded by the customer, checked by the admin. */
export interface BookingPaymentSlip {
  id: string;
  /** Private storage path; the file is served only through /api/bookings/slip. */
  storagePath: string;
  fileName: string;
  contentType: string;
  size: number;
  /** Amount the customer says they transferred. */
  amount: number;
  uploadedAt: string;
  status: BookingPaymentSlipStatus;
  reviewedAt?: string;
  reviewedBy?: string;
  /** Reason given when a slip is rejected. */
  reviewNote?: string;
  /** Payment record created when the slip was accepted. */
  paymentId?: string;
}

export interface BookingSubmissionInput {
  bookingType: BookingType;
  divisionId: 'sws' | 'u1' | 'travels' | 'it' | 'consulting' | 'other';
  serviceId: string;
  serviceSku?: string;
  serviceImageUrl?: string;
  packageId: string;
  packageSku?: string;
  date: string;
  time: string;
  location: BookingLocation;
  customer: CustomerDetails;
  notes?: string;
  couponCode?: string;
  discount?: number;
}

export interface BookingValidationResult {
  isValid: boolean;
  errors: Record<string, string>;
}

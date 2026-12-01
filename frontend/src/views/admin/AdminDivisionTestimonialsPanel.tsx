import React, { useEffect, useState } from 'react';
import { Edit2, MessageSquareQuote, Plus, Trash2 } from 'lucide-react';
import { AdminConfirmDialog } from '../../components/admin/AdminConfirmDialog';
import { AdminModal } from '../../components/admin/AdminModal';
import { Button } from '../../components/ui/Button';
import { adminService } from '../../services/adminService';
import { firestoreTestimonialsService } from '../../services/firestore/testimonials';
import type { FirestoreTestimonial } from '../../types/firestore';
import type { StatisticDivisionId } from '../../services/firestore/statistics';
import type { ToastMessage } from '../../components/admin/AdminToast';

const DIVISIONS: Array<{ id: StatisticDivisionId; label: string }> = [
  { id: 'mahdev', label: 'MAHDEV Main' },
  { id: 'sws', label: 'SWS Events' },
  { id: 'u1', label: 'Studio U1' },
  { id: 'it', label: 'IT Solutions' },
  { id: 'travels', label: 'Travels' },
  { id: 'mart', label: 'Online Mart' },
];

interface TestimonialForm {
  divisionId: StatisticDivisionId;
  customerName: string;
  role: string;
  company: string;
  message: string;
  rating: number;
  order: number;
  isPublished: boolean;
}

const EMPTY_FORM: TestimonialForm = {
  divisionId: 'mahdev',
  customerName: '',
  role: '',
  company: '',
  message: '',
  rating: 5,
  order: 0,
  isPublished: false,
};

interface AdminDivisionTestimonialsPanelProps {
  onNotify: (type: ToastMessage['type'], title: string, message: string) => void;
}

export const AdminDivisionTestimonialsPanel: React.FC<AdminDivisionTestimonialsPanelProps> = ({ onNotify }) => {
  const [testimonials, setTestimonials] = useState<FirestoreTestimonial[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [editing, setEditing] = useState<FirestoreTestimonial | null>(null);
  const [deleting, setDeleting] = useState<FirestoreTestimonial | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [divisionFilter, setDivisionFilter] = useState<StatisticDivisionId | 'all'>('all');
  const [formData, setFormData] = useState<TestimonialForm>(EMPTY_FORM);

  useEffect(() => {
    let active = true;
    firestoreTestimonialsService.getTestimonials('all', true)
      .then((items) => {
        if (active) {
          setTestimonials(items.filter((item) => item.source !== 'google'));
          setLoadError(null);
        }
      })
      .catch((error: unknown) => {
        if (!active) return;
        const message = error instanceof Error ? error.message : 'Testimonials could not be loaded.';
        setLoadError(message);
        console.error('[AdminDivisionTestimonialsPanel] Could not load testimonials:', error);
      })
      .finally(() => active && setIsLoading(false));

    const unsubscribe = firestoreTestimonialsService.subscribeTestimonials(
      'all',
      (items) => {
        setTestimonials(items.filter((item) => item.source !== 'google'));
        setLoadError(null);
        setIsLoading(false);
      },
      (error) => {
        setLoadError(error.message);
        console.error('[AdminDivisionTestimonialsPanel] Testimonial subscription failed:', error);
      }
    );
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const visibleTestimonials = testimonials
    .filter((item) => divisionFilter === 'all' || (item.divisionId || item.division) === divisionFilter)
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  const openCreate = () => {
    const divisionId = divisionFilter === 'all' ? 'mahdev' : divisionFilter;
    setEditing(null);
    setFormData({ ...EMPTY_FORM, divisionId, order: testimonials.length });
    setIsEditorOpen(true);
  };

  const openEdit = (testimonial: FirestoreTestimonial) => {
    setEditing(testimonial);
    setFormData({
      divisionId: DIVISIONS.some((division) => division.id === (testimonial.divisionId || testimonial.division))
        ? (testimonial.divisionId || testimonial.division) as StatisticDivisionId
        : 'mahdev',
      customerName: testimonial.customerName || testimonial.authorName || testimonial.author || '',
      role: testimonial.role || '',
      company: testimonial.company || '',
      message: testimonial.message || testimonial.quote || testimonial.text || '',
      rating: Number(testimonial.rating) || 5,
      order: Number(testimonial.order) || 0,
      isPublished: testimonial.isPublished === true,
    });
    setIsEditorOpen(true);
  };

  const save = async (event?: React.SyntheticEvent) => {
    event?.preventDefault();
    if (!formData.customerName.trim() || !formData.message.trim()) {
      onNotify('error', 'Required details missing', 'Enter the customer name and testimonial text.');
      return;
    }
    setIsSaving(true);
    const id = editing?.id || `testimonial-${formData.divisionId}-${Date.now()}`;
    try {
      await firestoreTestimonialsService.saveTestimonial(id, {
        division: formData.divisionId,
        divisionId: formData.divisionId,
        divisionName: DIVISIONS.find((division) => division.id === formData.divisionId)?.label,
        customerName: formData.customerName.trim(),
        role: formData.role.trim(),
        company: formData.company.trim(),
        message: formData.message.trim(),
        rating: formData.rating,
        order: formData.order,
        isPublished: formData.isPublished,
        isHidden: false,
        source: 'direct',
        sourceBadge: 'Client testimonial',
        status: formData.isPublished ? 'approved' : 'pending',
        updatedAt: new Date().toISOString(),
      });
      const auditSaved = await adminService.logAudit({
        action: editing ? 'DIVISION_TESTIMONIAL_UPDATED' : 'DIVISION_TESTIMONIAL_CREATED',
        entityType: 'Testimonial',
        entityId: id,
        details: `${editing ? 'Updated' : 'Created'} a direct testimonial for ${formData.divisionId}.`,
        status: 'success',
      });
      setIsEditorOpen(false);
      onNotify('success', editing ? 'Testimonial updated' : 'Testimonial created', 'The testimonial has been saved.');
      if (!auditSaved) onNotify('error', 'Audit log failed', 'The testimonial was saved, but the audit event could not be recorded.');
    } catch (error) {
      onNotify('error', 'Could not save testimonial', error instanceof Error ? error.message : 'The testimonial was not saved.');
    } finally {
      setIsSaving(false);
    }
  };

  const remove = async () => {
    if (!deleting) return;
    try {
      await firestoreTestimonialsService.deleteTestimonial(deleting.id);
      const auditSaved = await adminService.logAudit({
        action: 'DIVISION_TESTIMONIAL_DELETED',
        entityType: 'Testimonial',
        entityId: deleting.id,
        details: `Deleted direct testimonial ${deleting.id} for ${deleting.divisionId || deleting.division}.`,
        status: 'warning',
      });
      setTestimonials((current) => current.filter((item) => item.id !== deleting.id));
      setDeleting(null);
      onNotify('success', 'Testimonial deleted', 'The testimonial has been removed.');
      if (!auditSaved) onNotify('error', 'Audit log failed', 'The testimonial was deleted, but the audit event could not be recorded.');
    } catch (error) {
      onNotify('error', 'Could not delete testimonial', error instanceof Error ? error.message : 'The testimonial was not deleted.');
    }
  };

  return (
    <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
            <MessageSquareQuote className="h-5 w-5 text-blue-600" /> Division testimonials
          </h2>
          <p className="mt-1 text-xs text-slate-500">Create and moderate client testimonials separately from Google-sourced reviews.</p>
        </div>
        <div className="flex gap-2">
          <select value={divisionFilter} onChange={(event) => setDivisionFilter(event.target.value as StatisticDivisionId | 'all')} className="min-h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs">
            <option value="all">All sites</option>
            {DIVISIONS.map((division) => <option key={division.id} value={division.id}>{division.label}</option>)}
          </select>
          <Button size="sm" onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />}>Add testimonial</Button>
        </div>
      </div>

      {loadError && <p role="alert" className="rounded-xl bg-red-50 p-3 text-xs text-red-800">Could not load testimonials: {loadError}</p>}
      {isLoading ? (
        <p className="py-6 text-center text-sm text-slate-500">Loading testimonials…</p>
      ) : visibleTestimonials.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">No direct testimonials for this selection yet.</p>
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {visibleTestimonials.map((testimonial) => {
            const name = testimonial.customerName || testimonial.authorName || testimonial.author || 'Unnamed client';
            const text = testimonial.message || testimonial.quote || testimonial.text || '';
            const assignedDivision = testimonial.divisionId || testimonial.division || 'Unassigned';
            return (
              <article key={testimonial.id} className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wide text-blue-700">{assignedDivision}</p>
                    <h3 className="mt-1 text-sm font-bold text-slate-900">{name}</h3>
                    <p className="mt-1 text-xs leading-5 text-slate-600">{text}</p>
                    <p className="mt-2 text-[10px] font-semibold text-slate-500">{'★'.repeat(Math.max(0, Math.min(5, Number(testimonial.rating) || 0)))} · {testimonial.isPublished ? 'Published' : 'Draft'}</p>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <button type="button" aria-label={`Edit testimonial from ${name}`} onClick={() => openEdit(testimonial)} className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-700"><Edit2 className="h-4 w-4" /></button>
                    <button type="button" aria-label={`Delete testimonial from ${name}`} onClick={() => setDeleting(testimonial)} className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-700"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <AdminModal
        isOpen={isEditorOpen}
        onClose={() => setIsEditorOpen(false)}
        title={editing ? 'Edit client testimonial' : 'Add client testimonial'}
        subtitle="Only publish feedback with permission to share it."
        maxWidth="max-w-2xl"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => setIsEditorOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={save} isLoading={isSaving}>Save testimonial</Button>
          </div>
        }
      >
        <form onSubmit={save} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-xs font-semibold text-slate-700">Division
              <select value={formData.divisionId} onChange={(event) => setFormData({ ...formData, divisionId: event.target.value as StatisticDivisionId })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
                {DIVISIONS.map((division) => <option key={division.id} value={division.id}>{division.label}</option>)}
              </select>
            </label>
            <label className="block text-xs font-semibold text-slate-700">Customer name
              <input value={formData.customerName} onChange={(event) => setFormData({ ...formData, customerName: event.target.value })} maxLength={100} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" required />
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-xs font-semibold text-slate-700">Role (optional)
              <input value={formData.role} onChange={(event) => setFormData({ ...formData, role: event.target.value })} maxLength={100} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
            </label>
            <label className="block text-xs font-semibold text-slate-700">Company (optional)
              <input value={formData.company} onChange={(event) => setFormData({ ...formData, company: event.target.value })} maxLength={100} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
            </label>
          </div>
          <label className="block text-xs font-semibold text-slate-700">Testimonial
            <textarea value={formData.message} onChange={(event) => setFormData({ ...formData, message: event.target.value })} rows={4} maxLength={1200} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" required />
          </label>
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="block text-xs font-semibold text-slate-700">Rating
              <select value={formData.rating} onChange={(event) => setFormData({ ...formData, rating: Number(event.target.value) })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
                {[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} / 5</option>)}
              </select>
            </label>
            <label className="block text-xs font-semibold text-slate-700">Order
              <input type="number" min={0} value={formData.order} onChange={(event) => setFormData({ ...formData, order: Number(event.target.value) || 0 })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
            </label>
            <label className="flex items-center gap-2 self-end pb-2 text-xs font-semibold text-slate-700">
              <input type="checkbox" checked={formData.isPublished} onChange={(event) => setFormData({ ...formData, isPublished: event.target.checked })} />
              Publish publicly
            </label>
          </div>
        </form>
      </AdminModal>

      <AdminConfirmDialog
        isOpen={!!deleting}
        onClose={() => setDeleting(null)}
        title="Delete testimonial?"
        message={`Delete the testimonial from ${deleting?.customerName || deleting?.authorName || 'this client'}? This cannot be undone.`}
        confirmText="Delete"
        isDangerous
        onConfirm={remove}
      />
    </section>
  );
};

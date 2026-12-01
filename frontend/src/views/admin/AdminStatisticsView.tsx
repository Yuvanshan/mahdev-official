import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { BarChart3, Edit2, Plus, Trash2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { AdminConfirmDialog } from '../../components/admin/AdminConfirmDialog';
import { AdminModal } from '../../components/admin/AdminModal';
import { AdminToast, ToastMessage } from '../../components/admin/AdminToast';
import { adminService } from '../../services/adminService';
import {
  FirestoreStatistic,
  firestoreStatisticsService,
  StatisticCalculationMode,
  StatisticDivisionId,
} from '../../services/firestore/statistics';

const DIVISIONS: Array<{ id: StatisticDivisionId; label: string }> = [
  { id: 'mahdev', label: 'MAHDEV Main' },
  { id: 'sws', label: 'SWS Events' },
  { id: 'u1', label: 'Studio U1' },
  { id: 'it', label: 'IT Solutions' },
  { id: 'travels', label: 'Travels' },
  { id: 'mart', label: 'Online Mart' },
];

interface StatisticForm {
  divisionId: StatisticDivisionId;
  label: string;
  value: string;
  prefix: string;
  suffix: string;
  subtext: string;
  calculationMode: StatisticCalculationMode;
  startDate: string;
  order: number;
  isActive: boolean;
  isPublished: boolean;
}

const EMPTY_FORM: StatisticForm = {
  divisionId: 'mahdev',
  label: '',
  value: '',
  prefix: '',
  suffix: '',
  subtext: '',
  calculationMode: 'manual',
  startDate: '',
  order: 1,
  isActive: true,
  isPublished: false,
};

export const AdminStatisticsView: React.FC = () => {
  const [statistics, setStatistics] = useState<FirestoreStatistic[]>([]);
  const [selectedDivision, setSelectedDivision] = useState<StatisticDivisionId | 'all'>('all');
  const [formData, setFormData] = useState<StatisticForm>(EMPTY_FORM);
  const [editing, setEditing] = useState<FirestoreStatistic | null>(null);
  const [deleting, setDeleting] = useState<FirestoreStatistic | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (type: ToastMessage['type'], title: string, message: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((current) => [...current, { id, type, title, message }]);
    window.setTimeout(() => setToasts((current) => current.filter((toast) => toast.id !== id)), 4500);
  };

  const loadStatistics = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      setStatistics(await firestoreStatisticsService.getStatistics());
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Statistics could not be loaded.';
      setLoadError(message);
      console.error('[AdminStatisticsView] Could not load statistics:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStatistics();
    const unsubscribe = firestoreStatisticsService.subscribeStatistics(setStatistics, (error) => {
      setLoadError(error.message);
      console.error('[AdminStatisticsView] Statistics subscription failed:', error);
    });
    return unsubscribe;
  }, [loadStatistics]);

  const visibleStatistics = useMemo(() => statistics
    .filter((statistic) => selectedDivision === 'all' || statistic.divisionId === selectedDivision)
    .sort((a, b) => String(a.divisionId).localeCompare(String(b.divisionId)) || (a.order || 0) - (b.order || 0)),
  [selectedDivision, statistics]);

  const openCreate = () => {
    const divisionId = selectedDivision === 'all' ? 'mahdev' : selectedDivision;
    setEditing(null);
    setFormData({ ...EMPTY_FORM, divisionId, order: statistics.filter((item) => item.divisionId === divisionId).length + 1 });
    setIsEditorOpen(true);
  };

  const openEdit = (statistic: FirestoreStatistic) => {
    setEditing(statistic);
    setFormData({
      divisionId: DIVISIONS.some((division) => division.id === statistic.divisionId)
        ? statistic.divisionId as StatisticDivisionId
        : 'mahdev',
      label: statistic.label || '',
      value: statistic.value || '',
      prefix: statistic.prefix || '',
      suffix: statistic.suffix || '',
      subtext: statistic.subtext || '',
      calculationMode: statistic.calculationMode || 'manual',
      startDate: statistic.startDate || '',
      order: Number(statistic.order) || 1,
      isActive: statistic.isActive === true,
      isPublished: statistic.isPublished === true,
    });
    setIsEditorOpen(true);
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!formData.label.trim()) {
      addToast('error', 'Metric label required', 'Enter a clear name for the statistic.');
      return;
    }
    if (formData.calculationMode === 'manual' && !formData.value.trim()) {
      addToast('error', 'Metric value required', 'Enter a value for a manual statistic.');
      return;
    }
    if (formData.calculationMode === 'yearsSince' && !formData.startDate) {
      addToast('error', 'Business start date required', 'Choose the verified start date used to calculate experience.');
      return;
    }

    setIsSaving(true);
    const id = editing?.id || `stat-${formData.divisionId}-${Date.now()}`;
    try {
      await firestoreStatisticsService.saveStatistic(id, {
        ...formData,
        label: formData.label.trim(),
        value: formData.calculationMode === 'manual' ? formData.value.trim() : '',
        prefix: formData.prefix.trim(),
        suffix: formData.suffix.trim(),
        subtext: formData.subtext.trim(),
      });
      const auditSaved = await adminService.logAudit({
        action: editing ? 'DIVISION_STATISTIC_UPDATED' : 'DIVISION_STATISTIC_CREATED',
        entityType: 'Statistic',
        entityId: id,
        details: `${editing ? 'Updated' : 'Created'} ${formData.label.trim()} for ${formData.divisionId}.`,
        status: 'success',
      });
      await loadStatistics();
      setIsEditorOpen(false);
      addToast('success', editing ? 'Statistic updated' : 'Statistic created', 'The statistic has been saved.');
      if (!auditSaved) {
        addToast('error', 'Audit log failed', 'The statistic was saved, but the audit event could not be recorded.');
      }
    } catch (error) {
      addToast('error', 'Could not save statistic', error instanceof Error ? error.message : 'The statistic was not saved.');
    } finally {
      setIsSaving(false);
    }
  };

  const remove = async () => {
    if (!deleting) return;
    try {
      await firestoreStatisticsService.deleteStatistic(deleting.id);
      const auditSaved = await adminService.logAudit({
        action: 'DIVISION_STATISTIC_DELETED',
        entityType: 'Statistic',
        entityId: deleting.id,
        details: `Deleted ${deleting.label} for ${deleting.divisionId}.`,
        status: 'warning',
      });
      setStatistics((current) => current.filter((item) => item.id !== deleting.id));
      setDeleting(null);
      addToast('success', 'Statistic deleted', 'The statistic has been removed.');
      if (!auditSaved) addToast('error', 'Audit log failed', 'The statistic was deleted, but the audit event could not be recorded.');
    } catch (error) {
      addToast('error', 'Could not delete statistic', error instanceof Error ? error.message : 'The statistic was not deleted.');
    }
  };

  return (
    <div className="space-y-5">
      <AdminToast toasts={toasts} onDismiss={(id) => setToasts((current) => current.filter((toast) => toast.id !== id))} />
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
              <BarChart3 className="h-5 w-5 text-blue-600" /> Division statistics
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Manage per-site metrics, publish states, project counts, and experience start dates. Nothing is shown publicly until published.
            </p>
          </div>
          <Button size="sm" onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />}>
            Add statistic
          </Button>
        </div>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="text-xs font-semibold text-slate-700" htmlFor="statistics-division">Division</label>
          <select
            id="statistics-division"
            value={selectedDivision}
            onChange={(event) => setSelectedDivision(event.target.value as StatisticDivisionId | 'all')}
            className="min-h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800"
          >
            <option value="all">All sites</option>
            {DIVISIONS.map((division) => <option key={division.id} value={division.id}>{division.label}</option>)}
          </select>
        </div>
      </section>

      {loadError && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          Could not load statistics: {loadError}
          <button type="button" className="ml-3 font-semibold underline" onClick={() => void loadStatistics()}>Retry</button>
        </div>
      )}

      {isLoading ? (
        <p className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">Loading statistics…</p>
      ) : visibleStatistics.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          No metrics saved for this selection yet.
        </p>
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {visibleStatistics.map((statistic) => (
            <article key={statistic.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wide text-blue-700">
                    {DIVISIONS.find((division) => division.id === statistic.divisionId)?.label || 'Unassigned'}
                  </p>
                  <h3 className="mt-1 font-semibold text-slate-900">{statistic.label}</h3>
                  <p className="mt-1 text-sm text-slate-600">
                    {statistic.calculationMode === 'publishedProjects'
                      ? 'Calculated from published projects'
                      : statistic.calculationMode === 'yearsSince'
                        ? `Years since ${statistic.startDate || 'start date missing'}`
                        : `${statistic.prefix || ''}${statistic.value}${statistic.suffix || ''}`}
                  </p>
                  {statistic.subtext && <p className="mt-1 text-xs text-slate-500">{statistic.subtext}</p>}
                </div>
                <div className="flex shrink-0 gap-1">
                  <button type="button" aria-label={`Edit ${statistic.label}`} onClick={() => openEdit(statistic)} className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-700">
                    <Edit2 className="h-4 w-4" />
                  </button>
                  <button type="button" aria-label={`Delete ${statistic.label}`} onClick={() => setDeleting(statistic)} className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-700">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${statistic.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                  {statistic.isActive ? 'ACTIVE' : 'INACTIVE'}
                </span>
                <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${statistic.isPublished ? 'bg-blue-50 text-blue-700' : 'bg-amber-50 text-amber-700'}`}>
                  {statistic.isPublished ? 'PUBLISHED' : 'DRAFT'}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}

      <AdminModal
        isOpen={isEditorOpen}
        onClose={() => setIsEditorOpen(false)}
        title={editing ? 'Edit statistic' : 'Add statistic'}
        subtitle="Use verified figures only. Published project and experience values are derived automatically."
        maxWidth="max-w-2xl"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => setIsEditorOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={save} isLoading={isSaving}>Save statistic</Button>
          </div>
        }
      >
        <form onSubmit={save} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-xs font-semibold text-slate-700">
              Division
              <select value={formData.divisionId} onChange={(event) => setFormData({ ...formData, divisionId: event.target.value as StatisticDivisionId })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
                {DIVISIONS.map((division) => <option key={division.id} value={division.id}>{division.label}</option>)}
              </select>
            </label>
            <label className="block text-xs font-semibold text-slate-700">
              Calculation
              <select value={formData.calculationMode} onChange={(event) => setFormData({ ...formData, calculationMode: event.target.value as StatisticCalculationMode })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
                <option value="manual">Manual value</option>
                <option value="publishedProjects">Published project count</option>
                <option value="yearsSince">Years of experience</option>
              </select>
            </label>
          </div>
          <label className="block text-xs font-semibold text-slate-700">
            Metric label
            <input value={formData.label} onChange={(event) => setFormData({ ...formData, label: event.target.value })} maxLength={70} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" required />
          </label>
          {formData.calculationMode === 'manual' ? (
            <div className="grid gap-4 sm:grid-cols-3">
              <label className="block text-xs font-semibold text-slate-700">
                Value
                <input value={formData.value} onChange={(event) => setFormData({ ...formData, value: event.target.value })} maxLength={40} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" required />
              </label>
              <label className="block text-xs font-semibold text-slate-700">
                Prefix
                <input value={formData.prefix} onChange={(event) => setFormData({ ...formData, prefix: event.target.value })} maxLength={12} placeholder="e.g. LKR " className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              </label>
              <label className="block text-xs font-semibold text-slate-700">
                Suffix
                <input value={formData.suffix} onChange={(event) => setFormData({ ...formData, suffix: event.target.value })} maxLength={20} placeholder="e.g. +" className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              </label>
            </div>
          ) : formData.calculationMode === 'yearsSince' ? (
            <label className="block text-xs font-semibold text-slate-700">
              Verified business start date
              <input type="date" value={formData.startDate} onChange={(event) => setFormData({ ...formData, startDate: event.target.value })} max={new Date().toISOString().slice(0, 10)} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" required />
            </label>
          ) : (
            <p className="rounded-xl bg-blue-50 p-3 text-xs leading-5 text-blue-800">
              This value counts active, published portfolio records and updates when projects are published or archived.
            </p>
          )}
          <label className="block text-xs font-semibold text-slate-700">
            Supporting text (optional)
            <input value={formData.subtext} onChange={(event) => setFormData({ ...formData, subtext: event.target.value })} maxLength={100} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </label>
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="block text-xs font-semibold text-slate-700">
              Display order
              <input type="number" min={0} value={formData.order} onChange={(event) => setFormData({ ...formData, order: Number(event.target.value) || 0 })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
            </label>
            <label className="flex items-center gap-2 self-end pb-2 text-xs font-semibold text-slate-700">
              <input type="checkbox" checked={formData.isActive} onChange={(event) => setFormData({ ...formData, isActive: event.target.checked })} />
              Active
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
        title="Delete statistic?"
        message={`Delete "${deleting?.label}" from ${deleting?.divisionId}? This cannot be undone.`}
        confirmText="Delete"
        isDangerous
        onConfirm={remove}
      />
    </div>
  );
};

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Edit2, Link2, Plus, Trash2 } from 'lucide-react';
import { SOCIAL_PLATFORMS } from '../../components/common/SocialLinks';
import { AdminConfirmDialog } from '../../components/admin/AdminConfirmDialog';
import { AdminModal } from '../../components/admin/AdminModal';
import { AdminToast, ToastMessage } from '../../components/admin/AdminToast';
import { Button } from '../../components/ui/Button';
import { adminService } from '../../services/adminService';
import {
  FirestoreSocialLink,
  firestoreSocialLinksService,
  SocialPlatformId,
} from '../../services/firestore/socialLinks';
import type { StatisticDivisionId } from '../../services/firestore/statistics';

const DIVISIONS: Array<{ id: StatisticDivisionId; label: string }> = [
  { id: 'mahdev', label: 'MAHDEV Main' },
  { id: 'sws', label: 'SWS Events' },
  { id: 'u1', label: 'Studio U1' },
  { id: 'it', label: 'IT Solutions' },
  { id: 'travels', label: 'Travels' },
  { id: 'mart', label: 'Online Mart' },
];

interface SocialForm {
  divisionId: StatisticDivisionId;
  platform: SocialPlatformId;
  url: string;
  isActive: boolean;
  isPublished: boolean;
  order: number;
}

const EMPTY_FORM: SocialForm = {
  divisionId: 'mahdev',
  platform: 'facebook',
  url: '',
  isActive: true,
  isPublished: false,
  order: 0,
};

const idFor = (divisionId: StatisticDivisionId, platform: SocialPlatformId) => `social-${divisionId}-${platform}`;

export const AdminSocialMediaView: React.FC = () => {
  const [records, setRecords] = useState<FirestoreSocialLink[]>([]);
  const [selectedDivision, setSelectedDivision] = useState<StatisticDivisionId | 'all'>('all');
  const [formData, setFormData] = useState<SocialForm>(EMPTY_FORM);
  const [editing, setEditing] = useState<FirestoreSocialLink | null>(null);
  const [deleting, setDeleting] = useState<FirestoreSocialLink | null>(null);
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

  const loadRecords = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      setRecords(await firestoreSocialLinksService.getSocialLinks());
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Social profiles could not be loaded.';
      setLoadError(message);
      console.error('[AdminSocialMediaView] Could not load social profiles:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRecords();
    return firestoreSocialLinksService.subscribeSocialLinks(setRecords, (error) => {
      setLoadError(error.message);
      console.error('[AdminSocialMediaView] Social profile subscription failed:', error);
    });
  }, [loadRecords]);

  const visibleRecords = useMemo(() => records
    .filter((record) => selectedDivision === 'all' || record.divisionId === selectedDivision)
    .sort((a, b) => String(a.divisionId).localeCompare(String(b.divisionId)) || (a.order || 0) - (b.order || 0)),
  [records, selectedDivision]);

  const openCreate = () => {
    const divisionId = selectedDivision === 'all' ? 'mahdev' : selectedDivision;
    setEditing(null);
    setFormData({ ...EMPTY_FORM, divisionId });
    setIsEditorOpen(true);
  };

  const openEdit = (record: FirestoreSocialLink) => {
    setEditing(record);
    setFormData({
      divisionId: record.divisionId,
      platform: record.platform,
      url: record.url,
      isActive: record.isActive === true,
      isPublished: record.isPublished === true,
      order: Number(record.order) || 0,
    });
    setIsEditorOpen(true);
  };

  const save = async (event?: React.SyntheticEvent) => {
    event?.preventDefault();
    if (!formData.url.trim()) {
      addToast('error', 'Profile URL required', 'Enter the full public URL for this social profile.');
      return;
    }
    const id = idFor(formData.divisionId, formData.platform);
    if (!editing && records.some((record) => record.id === id)) {
      addToast('error', 'Profile already exists', 'Edit the existing platform record for this division instead.');
      return;
    }
    setIsSaving(true);
    try {
      await firestoreSocialLinksService.saveSocialLink(id, formData);
      const auditSaved = await adminService.logAudit({
        action: editing ? 'SOCIAL_PROFILE_UPDATED' : 'SOCIAL_PROFILE_CREATED',
        entityType: 'SocialLink',
        entityId: id,
        details: `${editing ? 'Updated' : 'Created'} ${formData.platform} profile for ${formData.divisionId}.`,
        status: 'success',
      });
      await loadRecords();
      setIsEditorOpen(false);
      addToast('success', 'Social profile saved', 'The profile has been saved.');
      if (!auditSaved) addToast('error', 'Audit log failed', 'The profile was saved, but the audit event could not be recorded.');
    } catch (error) {
      addToast('error', 'Could not save profile', error instanceof Error ? error.message : 'The profile was not saved.');
    } finally {
      setIsSaving(false);
    }
  };

  const remove = async () => {
    if (!deleting) return;
    try {
      await firestoreSocialLinksService.deleteSocialLink(deleting.id);
      const auditSaved = await adminService.logAudit({
        action: 'SOCIAL_PROFILE_DELETED',
        entityType: 'SocialLink',
        entityId: deleting.id,
        details: `Deleted ${deleting.platform} profile for ${deleting.divisionId}.`,
        status: 'warning',
      });
      setRecords((current) => current.filter((record) => record.id !== deleting.id));
      setDeleting(null);
      addToast('success', 'Social profile deleted', 'The profile has been removed.');
      if (!auditSaved) addToast('error', 'Audit log failed', 'The profile was deleted, but the audit event could not be recorded.');
    } catch (error) {
      addToast('error', 'Could not delete profile', error instanceof Error ? error.message : 'The profile was not deleted.');
    }
  };

  return (
    <div className="space-y-5">
      <AdminToast toasts={toasts} onDismiss={(id) => setToasts((current) => current.filter((toast) => toast.id !== id))} />
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
              <Link2 className="h-5 w-5 text-blue-600" /> Division social profiles
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Each website has separate social URLs. Draft or inactive profiles are never shown on public pages.
            </p>
          </div>
          <Button size="sm" onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />}>Add profile</Button>
        </div>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="text-xs font-semibold text-slate-700" htmlFor="social-division">Division</label>
          <select
            id="social-division"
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
          Could not load social profiles: {loadError}
          <button type="button" className="ml-3 font-semibold underline" onClick={() => void loadRecords()}>Retry</button>
        </div>
      )}
      {isLoading ? (
        <p className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">Loading social profiles…</p>
      ) : visibleRecords.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">No social profiles saved for this selection yet.</p>
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {visibleRecords.map((record) => {
            const platform = SOCIAL_PLATFORMS.find((item) => item.id === record.platform);
            const Icon = platform?.Icon;
            return (
              <article key={record.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex min-w-0 items-center gap-3">
                    {Icon && <Icon aria-hidden="true" className="h-5 w-5 shrink-0 text-blue-700" />}
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold uppercase tracking-wide text-blue-700">
                        {DIVISIONS.find((division) => division.id === record.divisionId)?.label || record.divisionId}
                      </p>
                      <h3 className="font-semibold capitalize text-slate-900">{platform?.label || record.platform}</h3>
                      <a className="block max-w-full truncate text-xs text-slate-500 underline" href={record.url} target="_blank" rel="noopener noreferrer">{record.url}</a>
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <button type="button" aria-label={`Edit ${platform?.label || record.platform}`} onClick={() => openEdit(record)} className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-700"><Edit2 className="h-4 w-4" /></button>
                    <button type="button" aria-label={`Delete ${platform?.label || record.platform}`} onClick={() => setDeleting(record)} className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-700"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
                <div className="mt-3 flex gap-2">
                  <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${record.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>{record.isActive ? 'ACTIVE' : 'INACTIVE'}</span>
                  <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${record.isPublished ? 'bg-blue-50 text-blue-700' : 'bg-amber-50 text-amber-700'}`}>{record.isPublished ? 'PUBLISHED' : 'DRAFT'}</span>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <AdminModal
        isOpen={isEditorOpen}
        onClose={() => setIsEditorOpen(false)}
        title={editing ? 'Edit social profile' : 'Add social profile'}
        subtitle="Use the official public profile URL for the selected division."
        maxWidth="max-w-xl"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => setIsEditorOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={save} isLoading={isSaving}>Save profile</Button>
          </div>
        }
      >
        <form onSubmit={save} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-xs font-semibold text-slate-700">
              Division
              <select value={formData.divisionId} disabled={!!editing} onChange={(event) => setFormData({ ...formData, divisionId: event.target.value as StatisticDivisionId })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm disabled:bg-slate-100">
                {DIVISIONS.map((division) => <option key={division.id} value={division.id}>{division.label}</option>)}
              </select>
            </label>
            <label className="block text-xs font-semibold text-slate-700">
              Platform
              <select value={formData.platform} disabled={!!editing} onChange={(event) => setFormData({ ...formData, platform: event.target.value as SocialPlatformId })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm disabled:bg-slate-100">
                {SOCIAL_PLATFORMS.map((platform) => <option key={platform.id} value={platform.id}>{platform.label}</option>)}
              </select>
            </label>
          </div>
          <label className="block text-xs font-semibold text-slate-700">
            Profile URL
            <input type="url" value={formData.url} onChange={(event) => setFormData({ ...formData, url: event.target.value })} placeholder="https://…" className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" required />
          </label>
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="block text-xs font-semibold text-slate-700">
              Display order
              <input type="number" min={0} value={formData.order} onChange={(event) => setFormData({ ...formData, order: Number(event.target.value) || 0 })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
            </label>
            <label className="flex items-center gap-2 self-end pb-2 text-xs font-semibold text-slate-700">
              <input type="checkbox" checked={formData.isActive} onChange={(event) => setFormData({ ...formData, isActive: event.target.checked })} /> Active
            </label>
            <label className="flex items-center gap-2 self-end pb-2 text-xs font-semibold text-slate-700">
              <input type="checkbox" checked={formData.isPublished} onChange={(event) => setFormData({ ...formData, isPublished: event.target.checked })} /> Publish publicly
            </label>
          </div>
        </form>
      </AdminModal>

      <AdminConfirmDialog
        isOpen={!!deleting}
        onClose={() => setDeleting(null)}
        title="Delete social profile?"
        message={`Delete ${deleting?.platform} for ${deleting?.divisionId}? This cannot be undone.`}
        confirmText="Delete"
        isDangerous
        onConfirm={remove}
      />
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import {
  Layers,
  Search,
  Plus,
  Edit2,
  Trash2,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Image as ImageIcon,
  ExternalLink,
  Calendar,
  Sparkles,
  Tag,
  Building,
  Star,
  Barcode,
  Copy,
  Check,
} from 'lucide-react';
import { CmsPortfolioProject } from '../../types/cms';
import { cmsService } from '../../services/cmsService';
import { firestorePortfolioService } from '../../services/firestore/portfolio';
import { purgeRemovedStudioPostsFromFirestore } from '../../services/firestore/databaseManagement';
import { Button } from '../../components/ui/Button';
import { AdminModal } from '../../components/admin/AdminModal';
import { AdminConfirmDialog } from '../../components/admin/AdminConfirmDialog';
import { MediaPickerModal } from '../../components/admin/MediaPickerModal';
import { AdminToast, ToastMessage } from '../../components/admin/AdminToast';
import { DivisionId } from '../../types';

const DIVISION_NAMES: Record<DivisionId, string> = {
  sws: 'SWS Event Management',
  u1: 'U1 Studio',
  it: 'Mahdev IT & Solutions',
  travels: 'Mahdev Travels',
  mart: 'Mahdev Online Mart',
};

export const AdminPortfolioView: React.FC = () => {
  const [portfolioItems, setPortfolioItems] = useState<CmsPortfolioProject[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [divisionFilter, setDivisionFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'deleted'>('all');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Modal States
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<CmsPortfolioProject | null>(null);
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Delete State
  const [deletingItem, setDeletingItem] = useState<CmsPortfolioProject | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    sku: '',
    divisionId: 'sws' as DivisionId,
    category: 'Gala & Summits',
    client: '',
    year: '2025',
    summary: '',
    fullDescription: '',
    impactMetricsText: '',
    highlightsText: 'Executive Keynote Setup\nMulti-Camera 4K Broadcast\nInteractive Stage Lighting',
    deliverablesText: 'Event Production, Live Stream, Post-production Recap',
    imageUrl: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=80',
    tagsText: 'Summit, Production, Corporate',
    liveUrl: '',
    isFeatured: false,
    isActive: true,
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [copiedSku, setCopiedSku] = useState<string | null>(null);

  const copyToClipboard = (text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedSku(text);
    addToast('info', 'SKU Copied', `Copied "${text}" to clipboard.`);
    setTimeout(() => setCopiedSku(null), 2000);
  };

  const generatePortfolioSku = (division: string, title?: string): string => {
    const divCode = (division || 'SWS').replace(/[^a-zA-Z0-9]/g, '').slice(0, 3).toUpperCase();
    const cleanTitle = title
      ? title.replace(/[^a-zA-Z0-9]/g, '').slice(0, 4).toUpperCase()
      : 'PRJ';
    const rand = Math.floor(100 + Math.random() * 900);
    return `PORT-${divCode}-${cleanTitle || 'GEN'}-${rand}`;
  };

  const addToast = (type: ToastMessage['type'], title: string, message: string) => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const loadData = () => {
    const data = cmsService.getAll<CmsPortfolioProject>('portfolio', {
      search: searchQuery,
      divisionId: divisionFilter,
      status: statusFilter,
      includeDeleted: statusFilter === 'deleted' || statusFilter === 'all',
    });
    const seen = new Set<string>();
    const deduped = data.filter((p) => !seen.has(p.id) && seen.add(p.id));
    setPortfolioItems(deduped);
  };

  useEffect(() => {
    loadData();
    const unsub = cmsService.subscribe('portfolio', loadData);
    return () => unsub();
  }, [searchQuery, divisionFilter, statusFilter]);

  const handleOpenCreate = () => {
    setEditingItem(null);
    setFormData({
      title: '',
      sku: generatePortfolioSku('sws'),
      divisionId: 'sws',
      category: 'Gala & Summits',
      client: '',
      year: new Date().getFullYear().toString(),
      summary: '',
      fullDescription: '',
      impactMetricsText: '',
      highlightsText: 'Keynote Audio Visuals\n4K Multi-cam Live Production\nInteractive Stage Design',
      deliverablesText: 'Event Production, Live Stream, Photo & Video Documentation',
      imageUrl: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=80',
      tagsText: 'Enterprise, Production, Corporate',
      liveUrl: '',
      isFeatured: false,
      isActive: true,
    });
    setFormErrors({});
    setIsDirty(false);
    setIsEditorOpen(true);
  };

  const handleOpenEdit = (item: CmsPortfolioProject) => {
    setEditingItem(item);
    setFormData({
      title: item.title,
      sku: item.sku || generatePortfolioSku(item.divisionId, item.title),
      divisionId: item.divisionId,
      category: item.category,
      client: item.client || '',
      year: item.year || '2025',
      summary: item.summary || '',
      fullDescription: item.fullDescription || item.summary || '',
      impactMetricsText: (item.impactMetrics || []).map((metric) => `${metric.label} | ${metric.value}`).join('\n'),
      highlightsText: (item.highlights || []).join('\n'),
      deliverablesText: (item.deliverables || []).join(', '),
      imageUrl: item.imageUrl,
      tagsText: (item.tags || []).join(', '),
      liveUrl: item.liveUrl || '',
      isFeatured: !!item.isFeatured,
      isActive: item.isActive !== false,
    });
    setFormErrors({});
    setIsDirty(false);
    setIsEditorOpen(true);
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.title.trim()) errors.title = 'Project title is required';
    if (!formData.client.trim()) errors.client = 'Client or partner name is required';
    if (!formData.summary.trim()) errors.summary = 'Summary is required';
    if (!formData.imageUrl.trim()) errors.imageUrl = 'Cover image URL is required';
    const invalidMetric = formData.impactMetricsText.split('\n').some((line) => {
      if (!line.trim()) return false;
      const [label, value] = line.split('|');
      return !label?.trim() || !value?.trim();
    });
    if (invalidMetric) errors.impactMetrics = 'Each metric must use the format: Label | Value';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSaving(true);
    try {
      const finalSku = (formData.sku || generatePortfolioSku(formData.divisionId, formData.title)).trim().toUpperCase();

      const payload: Partial<CmsPortfolioProject> = {
        title: formData.title,
        sku: finalSku,
        divisionId: formData.divisionId,
        category: formData.category,
        client: formData.client,
        year: formData.year,
        summary: formData.summary,
        fullDescription: formData.fullDescription || formData.summary,
        highlights: formData.highlightsText.split('\n').map((s) => s.trim()).filter(Boolean),
        deliverables: formData.deliverablesText.split(',').map((s) => s.trim()).filter(Boolean),
        imageUrl: formData.imageUrl,
        galleryImages: [formData.imageUrl],
        tags: formData.tagsText.split(',').map((s) => s.trim()).filter(Boolean),
        liveUrl: formData.liveUrl || undefined,
        isFeatured: formData.isFeatured,
        isActive: formData.isActive,
        impactMetrics: formData.impactMetricsText
          .split('\n')
          .map((line) => {
            const [label, ...valueParts] = line.split('|');
            return { label: label.trim(), value: valueParts.join('|').trim() };
          })
          .filter((metric) => metric.label && metric.value),
      };

      if (editingItem) {
        await cmsService.update<CmsPortfolioProject>('portfolio', editingItem.id, payload);
        try {
          await firestorePortfolioService.savePortfolio(editingItem.id, payload as any);
        } catch (fErr) {
          console.warn('[AdminPortfolio] database save notice:', fErr);
        }
        addToast('success', 'Case Study Saved', `"${formData.title}" updated.`);
      } else {
        const created = await cmsService.create<CmsPortfolioProject>('portfolio', payload);
        try {
          await firestorePortfolioService.savePortfolio(created.id, payload as any);
        } catch (fErr) {
          console.warn('[AdminPortfolio] database create notice:', fErr);
        }
        addToast('success', 'Case Study Created', `"${formData.title}" added to portfolio.`);
      }
      setIsDirty(false);
      setIsEditorOpen(false);
      loadData();
    } catch (err: any) {
      addToast('error', 'Error Saving Portfolio', err.message || 'Operation failed.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteConfirm = async (permanent: boolean) => {
    if (!deletingItem) return;
    try {
      if (permanent) {
        await cmsService.hardDelete('portfolio', deletingItem.id);
        addToast('warning', 'Permanent Deletion', `"${deletingItem.title}" removed permanently from the database & CMS.`);
      } else {
        await cmsService.softDelete('portfolio', deletingItem.id);
        addToast('info', 'Case Study Archived', `"${deletingItem.title}" archived.`);
      }
    } catch (err: any) {
      console.warn('[AdminPortfolio] Deletion sync error:', err);
    }
    setDeletingItem(null);
    loadData();
  };

  const [isPurgingStudio, setIsPurgingStudio] = useState(false);

  const handlePurgeStudioPosts = async () => {
    if (!window.confirm('Are you sure you want to permanently delete all removed/archived Studio posts from the database? This cannot be undone.')) {
      return;
    }
    setIsPurgingStudio(true);
    try {
      const res = await purgeRemovedStudioPostsFromFirestore(false);
      addToast(
        res.success ? 'success' : 'warning',
        'Studio Posts Cleaned',
        `Cleaned ${res.galleryDeleted} gallery items and ${res.portfolioDeleted} portfolio items from the database.`
      );
      loadData();
    } catch (err: any) {
      addToast('error', 'Cleanup Failed', err.message || 'Could not purge studio posts.');
    } finally {
      setIsPurgingStudio(false);
    }
  };

  const handleRestore = async (item: CmsPortfolioProject) => {
    try {
      await cmsService.restore('portfolio', item.id);
      addToast('success', 'Case Study Restored', `"${item.title}" restored.`);
      loadData();
    } catch (error) {
      console.error('[AdminPortfolio] Restore failed:', error);
      addToast('error', 'Restore Failed', error instanceof Error ? error.message : 'Could not update the database.');
    }
  };

  return (
    <div className="space-y-6">
      <AdminToast toasts={toasts} onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))} />

      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-display text-lg font-bold text-slate-900">Projects & Case Studies</h2>
            <span className="bg-blue-100 text-blue-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
              {portfolioItems.length} Projects
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Showcase enterprise deliverables, client engagements, high-profile summits, and media productions.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handlePurgeStudioPosts}
            disabled={isPurgingStudio}
            className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 border-rose-200"
          >
            <Trash2 className="w-3.5 h-3.5 mr-1.5" />
            {isPurgingStudio ? 'Cleaning database...' : 'Purge Removed Studio Posts'}
          </Button>
          <Button variant="electric" size="sm" onClick={handleOpenCreate}>
            <Plus className="w-3.5 h-3.5 mr-1.5" />
            Add Project
          </Button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search project title, client..."
            className="w-full pl-10 pr-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto">
          <select
            value={divisionFilter}
            onChange={(e) => setDivisionFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 font-semibold cursor-pointer"
          >
            <option value="all">All Divisions</option>
            <option value="sws">SWS Event Management</option>
            <option value="u1">U1 Studio</option>
            <option value="it">Mahdev IT & Solutions</option>
            <option value="travels">Mahdev Travels</option>
            <option value="mart">Mahdev Online Mart</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 font-semibold cursor-pointer"
          >
            <option value="all">All Status</option>
            <option value="active">Active Only</option>
            <option value="deleted">Archived</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-semibold uppercase text-[10px] tracking-wider border-b border-slate-100">
              <tr>
                <th className="py-3.5 px-4">Case Study & Visual</th>
                <th className="py-3.5 px-4">Division & Client</th>
                <th className="py-3.5 px-4">Scope & Summary</th>
                <th className="py-3.5 px-4">Year</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {portfolioItems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    No portfolio projects found matching filter.
                  </td>
                </tr>
              ) : (
                portfolioItems.map((item) => (
                  <tr key={item.id} className={`hover:bg-slate-50/80 transition-colors ${item.isDeleted ? 'bg-slate-50/50 opacity-60' : ''}`}>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          className="w-12 h-9 rounded-lg object-cover bg-slate-100 border border-slate-200 shrink-0"
                          onError={(e) => {
                            (e.target as HTMLElement).style.display = 'none';
                          }}
                        />
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-slate-900">{item.title}</span>
                            {item.isFeatured && (
                              <span className="bg-amber-100 text-amber-800 text-[9px] font-bold px-1.5 py-0.2 rounded flex items-center gap-0.5">
                                <Star className="w-2.5 h-2.5 fill-amber-500 text-amber-500" />
                                FEATURED
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[10px] text-slate-500 font-mono">{item.category}</span>
                            <button
                              type="button"
                              onClick={() => copyToClipboard(item.sku || `PORT-${item.divisionId.toUpperCase()}-${item.id.slice(-4)}`)}
                              className="inline-flex items-center gap-1 font-mono text-[9px] font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 px-1.5 py-0.5 rounded border border-slate-200 transition-colors cursor-pointer"
                              title="Click to copy SKU"
                            >
                              <Barcode className="w-2.5 h-2.5 text-slate-500" />
                              <span>{item.sku || `PORT-${item.divisionId.toUpperCase()}-${item.id.slice(-4)}`}</span>
                              {copiedSku === (item.sku || `PORT-${item.divisionId.toUpperCase()}-${item.id.slice(-4)}`) ? (
                                <Check className="w-2.5 h-2.5 text-emerald-600" />
                              ) : (
                                <Copy className="w-2.5 h-2.5 text-slate-400" />
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-slate-900 block">{item.client}</span>
                      <span className="text-[10px] text-blue-600 font-bold uppercase">
                        {DIVISION_NAMES[item.divisionId] || item.divisionId}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 max-w-xs truncate text-slate-600">
                      {item.summary}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-600 text-[11px]">
                      {item.year || '2025'}
                    </td>
                    <td className="py-3.5 px-4">
                      {item.isDeleted ? (
                        <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                          Archived
                        </span>
                      ) : item.isActive !== false ? (
                        <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 w-fit">
                          <CheckCircle2 className="w-3 h-3" /> Active
                        </span>
                      ) : (
                        <span className="bg-slate-100 text-slate-700 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 w-fit">
                          <XCircle className="w-3 h-3" /> Inactive
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        {item.isDeleted ? (
                          <Button variant="outline" size="sm" onClick={() => handleRestore(item)} className="text-blue-600">
                            <RotateCcw className="w-3.5 h-3.5 mr-1" />
                            Restore
                          </Button>
                        ) : (
                          <>
                            <button
                              onClick={() => handleOpenEdit(item)}
                              className="p-1.5 rounded-lg text-slate-600 hover:text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer"
                              title="Edit Portfolio"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => setDeletingItem(item)}
                              className="p-1.5 rounded-lg text-slate-600 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                              title="Archive / Delete"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Editor Modal */}
      <AdminModal
        isOpen={isEditorOpen}
        onClose={() => setIsEditorOpen(false)}
        title={editingItem ? `Edit Project: ${editingItem.title}` : 'Create Portfolio Case Study'}
        subtitle="Manage client engagement showcase, high-res photography, and division attribution."
        isDirty={isDirty}
        maxWidth="2xl"
      >
        <form onSubmit={handleSave} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-1">
              <label className="block font-semibold text-slate-700 mb-1">Project Title *</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => {
                  setFormData({ ...formData, title: e.target.value });
                  setIsDirty(true);
                }}
                placeholder="e.g. Ceylon Petroleum Gala"
                className="w-full px-3 py-2 border rounded-xl border-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              {formErrors.title && <p className="text-red-600 text-[10px] mt-0.5">{formErrors.title}</p>}
            </div>

            <div className="sm:col-span-1">
              <div className="flex items-center justify-between mb-1">
                <label className="block font-semibold text-slate-700">Project SKU *</label>
                <button
                  type="button"
                  onClick={() => {
                    const newSku = generatePortfolioSku(formData.divisionId, formData.title);
                    setFormData((prev) => ({ ...prev, sku: newSku }));
                    setIsDirty(true);
                  }}
                  className="text-[10px] text-blue-600 font-semibold hover:underline cursor-pointer"
                >
                  Generate
                </button>
              </div>
              <div className="relative">
                <Barcode className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={formData.sku}
                  onChange={(e) => {
                    setFormData({ ...formData, sku: e.target.value.toUpperCase() });
                    setIsDirty(true);
                  }}
                  placeholder="e.g. PORT-SWS-GAL-101"
                  className="w-full pl-8 pr-3 py-2 border rounded-xl border-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none font-mono uppercase text-xs"
                />
              </div>
            </div>

            <div className="sm:col-span-1">
              <label className="block font-semibold text-slate-700 mb-1">Client / Partner *</label>
              <input
                type="text"
                value={formData.client}
                onChange={(e) => {
                  setFormData({ ...formData, client: e.target.value });
                  setIsDirty(true);
                }}
                placeholder="e.g. Forbes Marshall"
                className="w-full px-3 py-2 border rounded-xl border-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              {formErrors.client && <p className="text-red-600 text-[10px] mt-0.5">{formErrors.client}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Division *</label>
              <select
                value={formData.divisionId}
                onChange={(e) => {
                  setFormData({ ...formData, divisionId: e.target.value as DivisionId });
                  setIsDirty(true);
                }}
                className="w-full px-3 py-2 border rounded-xl border-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              >
                <option value="sws">SWS Event Management</option>
                <option value="u1">U1 Studio</option>
                <option value="it">Mahdev IT & Solutions</option>
                <option value="travels">Mahdev Travels</option>
                <option value="mart">Mahdev Online Mart</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Category / Type</label>
              <input
                type="text"
                value={formData.category}
                onChange={(e) => {
                  setFormData({ ...formData, category: e.target.value });
                  setIsDirty(true);
                }}
                placeholder="e.g. Live Production"
                className="w-full px-3 py-2 border rounded-xl border-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Year</label>
              <input
                type="text"
                value={formData.year}
                onChange={(e) => {
                  setFormData({ ...formData, year: e.target.value });
                  setIsDirty(true);
                }}
                placeholder="2025"
                className="w-full px-3 py-2 border rounded-xl border-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none font-mono"
              />
            </div>
          </div>

          {/* Media Image */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Project Cover Image *</label>
            <div className="flex items-center gap-3">
              <input
                type="url"
                value={formData.imageUrl}
                onChange={(e) => {
                  setFormData({ ...formData, imageUrl: e.target.value });
                  setIsDirty(true);
                }}
                placeholder="https://images.unsplash.com/..."
                className="w-full px-3 py-2 border rounded-xl border-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none font-mono"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsMediaPickerOpen(true)}
                className="shrink-0"
              >
                <ImageIcon className="w-3.5 h-3.5 mr-1" />
                Select Media
              </Button>
            </div>
            {formData.imageUrl && (
              <div className="mt-2 flex items-center gap-3">
                <img
                  src={formData.imageUrl}
                  alt="Preview"
                  className="w-16 h-12 rounded-xl object-cover border border-slate-200 bg-slate-50"
                />
                <span className="text-[11px] text-slate-500">Live preview rendered.</span>
              </div>
            )}
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Live project URL</label>
            <input
              type="url"
              value={formData.liveUrl}
              onChange={(e) => {
                setFormData({ ...formData, liveUrl: e.target.value });
                setIsDirty(true);
              }}
              placeholder="https://example.com/project"
              className="w-full px-3 py-2 border rounded-xl border-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none font-mono"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Project Summary *</label>
            <textarea
              rows={2}
              value={formData.summary}
              onChange={(e) => {
                setFormData({ ...formData, summary: e.target.value });
                setIsDirty(true);
              }}
              placeholder="Brief summary of the engagement..."
              className="w-full px-3 py-2 border rounded-xl border-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
            {formErrors.summary && <p className="text-red-600 text-[10px] mt-0.5">{formErrors.summary}</p>}
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Detailed Description</label>
            <textarea
              rows={3}
              value={formData.fullDescription}
              onChange={(e) => {
                setFormData({ ...formData, fullDescription: e.target.value });
                setIsDirty(true);
              }}
              placeholder="Scope of work, execution complexity, attendance, and technical deliverables..."
              className="w-full px-3 py-2 border rounded-xl border-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Verified Project Metrics (one “Label | Value” per line)</label>
            <textarea
              rows={3}
              value={formData.impactMetricsText}
              onChange={(e) => {
                setFormData({ ...formData, impactMetricsText: e.target.value });
                setIsDirty(true);
              }}
              placeholder={'e.g. Guests served | 1,200\nEvent duration | 3 days'}
              className="w-full px-3 py-2 border rounded-xl border-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none font-mono"
            />
            {formErrors.impactMetrics && <p className="text-red-600 text-[10px] mt-0.5">{formErrors.impactMetrics}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Key Highlights (1 per line)</label>
              <textarea
                rows={3}
                value={formData.highlightsText}
                onChange={(e) => {
                  setFormData({ ...formData, highlightsText: e.target.value });
                  setIsDirty(true);
                }}
                placeholder="Executive Keynote Setup&#10;Multi-Camera Broadcast"
                className="w-full px-3 py-2 border rounded-xl border-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none font-mono"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Deliverables & Tags (comma separated)</label>
              <textarea
                rows={3}
                value={formData.tagsText}
                onChange={(e) => {
                  setFormData({ ...formData, tagsText: e.target.value });
                  setIsDirty(true);
                }}
                placeholder="Summit, Production, LED Wall"
                className="w-full px-3 py-2 border rounded-xl border-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none font-mono"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isActive}
                  onChange={(e) => {
                    setFormData({ ...formData, isActive: e.target.checked });
                    setIsDirty(true);
                  }}
                  className="w-4 h-4 rounded text-blue-600"
                />
                <span className="font-semibold text-slate-700">Active</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isFeatured}
                  onChange={(e) => {
                    setFormData({ ...formData, isFeatured: e.target.checked });
                    setIsDirty(true);
                  }}
                  className="w-4 h-4 rounded text-amber-600"
                />
                <span className="font-semibold text-slate-700">Featured</span>
              </label>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" type="button" onClick={() => setIsEditorOpen(false)}>
                Cancel
              </Button>
              <Button variant="electric" size="sm" type="submit" disabled={isSaving}>
                {isSaving ? 'Saving...' : editingItem ? 'Update Project' : 'Create Case Study'}
              </Button>
            </div>
          </div>
        </form>
      </AdminModal>

      {/* Media Picker */}
      <MediaPickerModal
        isOpen={isMediaPickerOpen}
        onClose={() => setIsMediaPickerOpen(false)}
        currentUrl={formData.imageUrl}
        onSelect={(url) => {
          setFormData({ ...formData, imageUrl: url });
          setIsDirty(true);
        }}
      />

      {/* Delete Confirmation */}
      <AdminConfirmDialog
        isOpen={!!deletingItem}
        title="Delete Portfolio Case Study"
        message={`Are you sure you want to remove project "${deletingItem?.title}"?`}
        itemIdentifier={deletingItem ? `${deletingItem.title} (${deletingItem.client})` : undefined}
        allowSoftDelete={true}
        isCurrentlyDeleted={deletingItem?.isDeleted}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeletingItem(null)}
      />
    </div>
  );
};

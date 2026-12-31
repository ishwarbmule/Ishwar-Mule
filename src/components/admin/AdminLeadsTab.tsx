import { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Mail,
  MessageSquare,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  createLeadAdmin,
  deleteLeadAdmin,
  updateLeadAdmin,
} from '@/src/lib/cms-store';
import {
  LEAD_PRIORITY_OPTIONS,
  LEAD_STATUS_OPTIONS,
  type LeadPriority,
  type LeadRecord,
  type LeadStatus,
} from '@/src/lib/seo-engine';
import { cn } from '@/src/lib/utils';

interface AdminLeadsTabProps {
  leads: LeadRecord[];
  onReload: () => Promise<void>;
  onNotify: (msg: string) => void;
}

const inputCls =
  'w-full h-9 px-2.5 border border-[#d4d4d4] focus:border-[#111111] focus:outline-none bg-white text-xs text-[#111111] placeholder:text-[#737373]';
const areaCls =
  'w-full p-2.5 border border-[#d4d4d4] focus:border-[#111111] focus:outline-none bg-white text-xs text-[#111111] placeholder:text-[#737373] resize-y';

function csvCell(value?: string): string {
  const safe = (value || '').replace(/\r?\n/g, ' ').replace(/"/g, '""');
  return `"${safe}"`;
}

function formatDate(iso?: string): string {
  if (!iso) return 'Just now';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function AdminLeadsTab({ leads, onReload, onNotify }: AdminLeadsTabProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | LeadStatus>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | LeadPriority>('all');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Partial<LeadRecord>>({});
  const [saving, setSaving] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [newLead, setNewLead] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    topic: 'Custom ERP / SaaS Development',
    message: '',
    status: 'new' as LeadStatus,
    priority: 'medium' as LeadPriority,
    estimatedValue: '',
    followUpDate: '',
    notes: '',
  });
  const [err, setErr] = useState<string | null>(null);

  const selectedLead = useMemo(
    () => leads.find((l) => l.id === selectedId) || null,
    [leads, selectedId],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return leads.filter((lead) => {
      if (statusFilter !== 'all' && lead.status !== statusFilter) return false;
      if (priorityFilter !== 'all' && lead.priority !== priorityFilter) return false;
      if (!q) return true;
      return `${lead.name} ${lead.email} ${lead.company || ''} ${lead.topic} ${lead.message}`
        .toLowerCase()
        .includes(q);
    });
  }, [leads, statusFilter, priorityFilter, query]);

  const kpis = useMemo(() => {
    const total = leads.length;
    const newCount = leads.filter((l) => l.status === 'new').length;
    const active = leads.filter((l) =>
      ['contacted', 'qualified', 'proposal'].includes(l.status),
    ).length;
    const won = leads.filter((l) => l.status === 'won').length;
    return { total, newCount, active, won };
  }, [leads]);

  const openLead = (lead: LeadRecord) => {
    setSelectedId(lead.id);
    setDraft({
      status: lead.status,
      priority: lead.priority,
      estimatedValue: lead.estimatedValue || '',
      followUpDate: lead.followUpDate || '',
      notes: lead.notes || '',
    });
    setErr(null);
  };

  const handleUpdateLead = async () => {
    if (!selectedLead) return;
    setSaving(true);
    setErr(null);
    try {
      await updateLeadAdmin(selectedLead.id, {
        status: draft.status || selectedLead.status,
        priority: draft.priority || selectedLead.priority,
        estimatedValue: draft.estimatedValue,
        followUpDate: draft.followUpDate,
        notes: draft.notes,
      });
      await onReload();
      onNotify(`Updated lead: ${selectedLead.name}`);
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Could not update lead.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteLead = async (lead: LeadRecord) => {
    setSaving(true);
    setErr(null);
    try {
      await deleteLeadAdmin(lead.id);
      if (selectedId === lead.id) setSelectedId(null);
      await onReload();
      onNotify(`Deleted lead: ${lead.name}`);
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Could not delete lead.');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateManualLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLead.name.trim() || !newLead.email.trim() || !newLead.message.trim()) {
      setErr('Name, email, and message are required.');
      return;
    }
    setSaving(true);
    setErr(null);
    try {
      await createLeadAdmin({
        ...newLead,
        sourcePage: 'admin-manual',
      });
      setShowAdd(false);
      setNewLead({
        name: '',
        email: '',
        phone: '',
        company: '',
        topic: 'Custom ERP / SaaS Development',
        message: '',
        status: 'new',
        priority: 'medium',
        estimatedValue: '',
        followUpDate: '',
        notes: '',
      });
      await onReload();
      onNotify('Manual lead added to pipeline.');
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Could not add lead.');
    } finally {
      setSaving(false);
    }
  };

  const handleExportCsv = () => {
    const header = [
      'Name',
      'Email',
      'Phone',
      'Company',
      'Topic',
      'Status',
      'Priority',
      'EstimatedValue',
      'FollowUpDate',
      'SourcePage',
      'Message',
      'Notes',
      'CreatedAt',
    ].join(',');
    const rows = filtered.map((l) =>
      [
        l.name,
        l.email,
        l.phone,
        l.company,
        l.topic,
        l.status,
        l.priority,
        l.estimatedValue,
        l.followUpDate,
        l.sourcePage,
        l.message,
        l.notes,
        l.createdAt,
      ]
        .map(csvCell)
        .join(','),
    );
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `leads-export-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      setCopiedId(null);
    }
  };

  const buildWhatsAppHref = (lead: LeadRecord): string | null => {
    const digits = (lead.phone || '').replace(/\D+/g, '');
    if (digits.length < 8) return null;
    const text = encodeURIComponent(
      `Hi ${lead.name}, thanks for reaching out regarding ${lead.topic}. When is a good time to discuss scope?`,
    );
    return `https://wa.me/${digits}?text=${text}`;
  };

  return (
    <div className="space-y-5">
      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 border border-[#111111] bg-white divide-x divide-y lg:divide-y-0 divide-[#111111]">
        {[
          { label: 'TOTAL LEADS', value: kpis.total },
          { label: 'NEW INBOX', value: kpis.newCount },
          { label: 'ACTIVE PIPELINE', value: kpis.active },
          { label: 'WON DEALS', value: kpis.won },
        ].map((item) => (
          <div key={item.label} className="p-4">
            <div className="font-mono text-[10px] text-[#666666]">{item.label}</div>
            <div className="font-mono text-2xl font-semibold text-[#111111] tabular mt-0.5">
              {item.value}
            </div>
          </div>
        ))}
      </div>

      {/* Filters & Actions */}
      <div className="border border-[#111111] bg-[#fafafa] p-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <label className="relative flex items-center w-full sm:w-56">
            <span className="sr-only">Search leads</span>
            <Search className="w-3.5 h-3.5 text-[#666666] absolute left-2.5 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, email, company..."
              className="w-full h-9 pl-8 pr-2.5 border border-[#d4d4d4] focus:border-[#111111] focus:outline-none bg-white text-xs"
            />
          </label>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | LeadStatus)}
            className="h-9 px-2.5 border border-[#d4d4d4] bg-white text-xs text-[#111111]"
          >
            <option value="all">All Statuses</option>
            {LEAD_STATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by priority"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as 'all' | LeadPriority)}
            className="h-9 px-2.5 border border-[#d4d4d4] bg-white text-xs text-[#111111]"
          >
            <option value="all">All Priorities</option>
            {LEAD_PRIORITY_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-1.5 h-9 px-3 border border-[#111111] bg-white text-xs font-medium text-[#111111] hover:bg-[#f4f4f5] cursor-pointer disabled:opacity-40"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => {
              setErr(null);
              setShowAdd(true);
            }}
            className="inline-flex items-center gap-1.5 h-9 px-3 bg-[#111111] text-white text-xs font-medium hover:bg-[#262626] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Lead
          </button>
        </div>
      </div>

      {err && (
        <div role="alert" className="border border-[#991b1b] bg-[#fef2f2] px-4 py-2.5 text-xs text-[#991b1b]">
          {err}
        </div>
      )}

      {/* Table + Side Detail Drawer */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_380px] border border-[#111111] bg-white">
        <div className="overflow-x-auto xl:border-r border-[#111111]">
          {filtered.length === 0 ? (
            <div className="p-10 text-center space-y-1.5">
              <p className="text-sm font-medium text-[#111111]">No leads match your filters</p>
              <p className="text-xs text-[#666666]">
                Submissions from the /contact form appear here automatically.
              </p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse text-xs min-w-[680px]">
              <thead>
                <tr className="border-b border-[#111111] bg-[#fafafa] font-mono text-[10px] text-[#525252]">
                  <th className="px-3.5 py-2.5">CONTACT</th>
                  <th className="px-3.5 py-2.5">TOPIC</th>
                  <th className="px-3.5 py-2.5">STATUS</th>
                  <th className="px-3.5 py-2.5">PRIORITY</th>
                  <th className="px-3.5 py-2.5">VALUE</th>
                  <th className="px-3.5 py-2.5">DATE</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5e5e5]">
                {filtered.map((lead) => {
                  const active = selectedId === lead.id;
                  return (
                    <tr
                      key={lead.id}
                      onClick={() => openLead(lead)}
                      className={cn(
                        'cursor-pointer transition-colors',
                        active ? 'bg-[#f4f4f5]' : 'hover:bg-[#fafafa]',
                      )}
                    >
                      <td className="px-3.5 py-3">
                        <div className="font-semibold text-[#111111]">{lead.name}</div>
                        <div className="font-mono text-[10.5px] text-[#525252]">{lead.email}</div>
                        {lead.company && (
                          <div className="text-[11px] text-[#666666]">{lead.company}</div>
                        )}
                      </td>
                      <td className="px-3.5 py-3 text-[#333333]">{lead.topic}</td>
                      <td className="px-3.5 py-3 font-mono text-[10.5px] uppercase text-[#111111]">
                        {lead.status}
                      </td>
                      <td className="px-3.5 py-3 font-mono text-[10.5px] uppercase text-[#525252]">
                        {lead.priority}
                      </td>
                      <td className="px-3.5 py-3 font-mono text-[11px] tabular text-[#111111]">
                        {lead.estimatedValue || '-'}
                      </td>
                      <td className="px-3.5 py-3 font-mono text-[10.5px] text-[#525252] whitespace-nowrap">
                        {formatDate(lead.createdAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Detail Drawer */}
        <aside className="bg-[#fafafa] p-5 border-t xl:border-t-0 border-[#111111]">
          {!selectedLead ? (
            <div className="h-full min-h-[240px] flex flex-col items-center justify-center text-center space-y-2 text-[#666666]">
              <p className="font-mono text-[11px] font-semibold text-[#111111]">SELECT A LEAD</p>
              <p className="text-xs max-w-[26ch]">
                Click any row to inspect the brief, update pipeline status, add notes, or reply.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2 border-b border-[#111111] pb-3">
                <div className="min-w-0">
                  <div className="font-mono text-[10px] text-[#666666]">
                    SOURCE: {(selectedLead.sourcePage || '/contact').toUpperCase()}
                  </div>
                  <h3 className="text-base font-semibold text-[#111111] truncate">
                    {selectedLead.name}
                  </h3>
                  <div className="font-mono text-[11px] text-[#404040] break-all">
                    {selectedLead.email}
                  </div>
                  {selectedLead.phone && (
                    <div className="font-mono text-[11px] text-[#404040] tabular">
                      {selectedLead.phone}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  aria-label="Close lead details"
                  onClick={() => setSelectedId(null)}
                  className="p-1 border border-[#d4d4d4] bg-white hover:border-[#111111] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                <a
                  href={`mailto:${encodeURIComponent(selectedLead.email)}?subject=${encodeURIComponent(
                    `Re: ${selectedLead.topic}`,
                  )}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#111111] text-white font-mono text-[10.5px] hover:bg-[#262626]"
                >
                  <Mail className="w-3 h-3" />
                  Reply Email
                </a>
                {buildWhatsAppHref(selectedLead) && (
                  <a
                    href={buildWhatsAppHref(selectedLead) || '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#111111] bg-white text-[#111111] font-mono text-[10.5px] hover:bg-[#f4f4f5]"
                  >
                    <MessageSquare className="w-3 h-3" />
                    WhatsApp
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => copyText(selectedLead.id, selectedLead.email)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-[#d4d4d4] bg-white text-[#111111] font-mono text-[10.5px] hover:border-[#111111] cursor-pointer"
                >
                  {copiedId === selectedLead.id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  {copiedId === selectedLead.id ? 'Copied' : 'Copy Email'}
                </button>
              </div>

              <div className="border border-[#d4d4d4] bg-white p-3 space-y-1">
                <div className="font-mono text-[10px] text-[#666666]">PROJECT BRIEF</div>
                <p className="text-xs text-[#262626] leading-relaxed whitespace-pre-wrap">
                  {selectedLead.message}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="font-mono text-[10px] text-[#525252]">STATUS</span>
                  <select
                    value={draft.status || selectedLead.status}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, status: e.target.value as LeadStatus }))
                    }
                    className={inputCls}
                  >
                    {LEAD_STATUS_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1">
                  <span className="font-mono text-[10px] text-[#525252]">PRIORITY</span>
                  <select
                    value={draft.priority || selectedLead.priority}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, priority: e.target.value as LeadPriority }))
                    }
                    className={inputCls}
                  >
                    {LEAD_PRIORITY_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="font-mono text-[10px] text-[#525252]">EST. VALUE</span>
                  <input
                    type="text"
                    maxLength={80}
                    value={draft.estimatedValue || ''}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, estimatedValue: e.target.value }))
                    }
                    placeholder="e.g. INR 1,50,000"
                    className={inputCls}
                  />
                </label>

                <label className="block space-y-1">
                  <span className="font-mono text-[10px] text-[#525252]">FOLLOW-UP DATE</span>
                  <input
                    type="date"
                    value={draft.followUpDate || ''}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, followUpDate: e.target.value }))
                    }
                    className={inputCls}
                  />
                </label>
              </div>

              <label className="block space-y-1">
                <span className="font-mono text-[10px] text-[#525252]">INTERNAL NOTES</span>
                <textarea
                  rows={4}
                  maxLength={4000}
                  value={draft.notes || ''}
                  onChange={(e) => setDraft((prev) => ({ ...prev, notes: e.target.value }))}
                  placeholder="Call summary, proposal link, objections, next step..."
                  className={areaCls}
                />
              </label>

              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleUpdateLead}
                  className="px-4 py-2 bg-[#111111] text-white text-xs font-medium hover:bg-[#262626] cursor-pointer disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleDeleteLead(selectedLead)}
                  className="inline-flex items-center gap-1 px-3 py-2 border border-[#d4d4d4] bg-white text-xs text-[#991b1b] hover:border-[#991b1b] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              </div>
            </div>
          )}
        </aside>
      </div>

      {/* Add Lead Form Modal-Like Panel */}
      {showAdd && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateManualLead}
            className="w-full max-w-lg border border-[#111111] bg-white p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-[#111111] pb-2.5">
              <h3 className="font-mono text-xs font-semibold text-[#111111]">ADD MANUAL LEAD</h3>
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="p-1 border border-[#d4d4d4] hover:border-[#111111] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="font-mono text-[10px] text-[#525252]">NAME *</span>
                <input
                  required
                  maxLength={120}
                  value={newLead.name}
                  onChange={(e) => setNewLead((p) => ({ ...p, name: e.target.value }))}
                  className={inputCls}
                />
              </label>
              <label className="block space-y-1">
                <span className="font-mono text-[10px] text-[#525252]">EMAIL *</span>
                <input
                  type="email"
                  required
                  maxLength={200}
                  value={newLead.email}
                  onChange={(e) => setNewLead((p) => ({ ...p, email: e.target.value }))}
                  className={inputCls}
                />
              </label>
              <label className="block space-y-1">
                <span className="font-mono text-[10px] text-[#525252]">PHONE / WHATSAPP</span>
                <input
                  maxLength={40}
                  value={newLead.phone}
                  onChange={(e) => setNewLead((p) => ({ ...p, phone: e.target.value }))}
                  className={inputCls}
                />
              </label>
              <label className="block space-y-1">
                <span className="font-mono text-[10px] text-[#525252]">COMPANY</span>
                <input
                  maxLength={140}
                  value={newLead.company}
                  onChange={(e) => setNewLead((p) => ({ ...p, company: e.target.value }))}
                  className={inputCls}
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="block space-y-1 sm:col-span-2">
                <span className="font-mono text-[10px] text-[#525252]">TOPIC *</span>
                <input
                  required
                  maxLength={120}
                  value={newLead.topic}
                  onChange={(e) => setNewLead((p) => ({ ...p, topic: e.target.value }))}
                  className={inputCls}
                />
              </label>
              <label className="block space-y-1">
                <span className="font-mono text-[10px] text-[#525252]">PRIORITY</span>
                <select
                  value={newLead.priority}
                  onChange={(e) => setNewLead((p) => ({ ...p, priority: e.target.value as LeadPriority }))}
                  className={inputCls}
                >
                  {LEAD_PRIORITY_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="block space-y-1">
              <span className="font-mono text-[10px] text-[#525252]">BRIEF / MESSAGE *</span>
              <textarea
                required
                rows={3}
                maxLength={5000}
                value={newLead.message}
                onChange={(e) => setNewLead((p) => ({ ...p, message: e.target.value }))}
                className={areaCls}
              />
            </label>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="px-4 py-2 border border-[#d4d4d4] text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 bg-[#111111] text-white text-xs font-medium cursor-pointer disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Create Lead'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

import { useState } from 'react';
import { Check, Pencil, RotateCcw, X } from 'lucide-react';
import { useCms } from '@/src/lib/cms-context';
import { cn } from '@/src/lib/utils';

interface LiveTextProps {
  editKey: string;
  page: string;
  label: string;
  defaultValue: string;
  className?: string;
  multiline?: boolean;
}

/**
 * Renders live-editable site copy backed by Neon PostgreSQL live_edits table.
 * When an admin enables Visual Live-Edit Mode, clicking the text opens an
 * inline editor directly over the rendered page.
 */
export function LiveText({
  editKey,
  page,
  label,
  defaultValue,
  className,
  multiline = false,
}: LiveTextProps) {
  const { getLiveText, isAdmin, liveEditMode, liveEdits, saveLiveText, resetLiveText } = useCms();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const value = getLiveText(editKey, defaultValue);
  const hasOverride = Boolean(liveEdits[editKey]);

  if (!liveEditMode || !isAdmin) {
    return <span className={className}>{value}</span>;
  }

  const startEdit = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDraft(value);
    setErr(null);
    setEditing(true);
  };

  const handleSave = async () => {
    setSaving(true);
    setErr(null);
    try {
      await saveLiveText({
        key: editKey,
        page,
        label,
        value: draft.trim(),
      });
      setEditing(false);
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setSaving(true);
    setErr(null);
    try {
      await resetLiveText(editKey);
      setEditing(false);
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Reset failed.');
    } finally {
      setSaving(false);
    }
  };

  if (editing) {
    return (
      <span
        className="inline-block w-full max-w-full border border-[#111111] bg-white p-2.5 text-left align-top shadow-sm z-40 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <span className="flex items-center justify-between gap-2 font-mono text-[10px] text-[#525252] mb-1.5">
          <span>EDITING: {label.toUpperCase()}</span>
          <span>{editKey}</span>
        </span>
        {multiline ? (
          <textarea
            rows={4}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className="w-full p-2 border border-[#111111] bg-[#fafafa] text-sm text-[#111111] font-normal leading-relaxed focus:outline-none"
          />
        ) : (
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className="w-full h-9 px-2 border border-[#111111] bg-[#fafafa] text-sm text-[#111111] font-normal focus:outline-none"
          />
        )}
        {err && (
          <span className="block text-[11px] text-[#991b1b] mt-1">{err}</span>
        )}
        <span className="flex flex-wrap items-center justify-between gap-2 mt-2">
          <span className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#111111] text-white font-mono text-[10.5px] font-medium hover:bg-[#262626] cursor-pointer disabled:opacity-50"
            >
              <Check className="w-3 h-3" />
              {saving ? 'Saving...' : 'Save'}
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => setEditing(false)}
              className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#d4d4d4] bg-white text-[#111111] font-mono text-[10.5px] hover:border-[#111111] cursor-pointer"
            >
              <X className="w-3 h-3" />
              Cancel
            </button>
          </span>
          {hasOverride && (
            <button
              type="button"
              disabled={saving}
              onClick={handleReset}
              className="inline-flex items-center gap-1 px-2 py-1 text-[#525252] hover:text-[#111111] font-mono text-[10.5px] cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Reset Default
            </button>
          )}
        </span>
      </span>
    );
  }

  return (
    <span
      role="button"
      tabIndex={0}
      onClick={startEdit}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          startEdit(e as unknown as React.MouseEvent);
        }
      }}
      title={`Click to live-edit: ${label}`}
      className={cn(
        className,
        'relative inline-block cursor-pointer border border-dashed transition-colors px-0.5 -mx-0.5',
        hasOverride
          ? 'border-[#111111] bg-[#f4f4f5]'
          : 'border-[#737373] hover:border-[#111111] hover:bg-[#fafafa]',
      )}
    >
      {value}
      <span
        aria-hidden="true"
        className="inline-flex items-center gap-0.5 ml-1.5 align-middle bg-[#111111] text-white font-mono text-[9px] px-1 py-0.5 leading-none"
      >
        <Pencil className="w-2.5 h-2.5" />
        EDIT
      </span>
    </span>
  );
}

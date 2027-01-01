import { useState } from 'react';
import { Download, ExternalLink, Pencil, RotateCcw, Save } from 'lucide-react';
import { PROFILE } from '@/src/lib/resume-data';
import { useCms } from '@/src/lib/cms-context';

interface AdminLiveEditTabProps {
  onNavigate: (path: string) => void;
  onNotify: (msg: string) => void;
}

interface EditableSlotDef {
  key: string;
  page: string;
  label: string;
  defaultValue: string;
  multiline?: boolean;
}

const KNOWN_SLOTS: EditableSlotDef[] = [
  {
    key: 'home_fullname',
    page: 'home',
    label: 'Hero Name',
    defaultValue: PROFILE.fullName,
  },
  {
    key: 'home_headline',
    page: 'home',
    label: 'Hero Headline',
    defaultValue: PROFILE.headline,
  },
  {
    key: 'home_subline',
    page: 'home',
    label: 'Hero Subline',
    defaultValue: PROFILE.subline,
    multiline: true,
  },
  {
    key: 'home_summary',
    page: 'home',
    label: 'Executive Summary',
    defaultValue: PROFILE.summary,
    multiline: true,
  },
  {
    key: 'portfolio_title',
    page: 'portfolio',
    label: 'Portfolio Page Title',
    defaultValue: 'Selected Portfolio & Live Builds',
  },
  {
    key: 'portfolio_intro',
    page: 'portfolio',
    label: 'Portfolio Intro Copy',
    defaultValue:
      'Production ERPs, multi-tenant SaaS products, and live client websites built across India, the US, the UK, and the UAE. Hover any image to view its true color.',
    multiline: true,
  },
  {
    key: 'contact_title',
    page: 'contact',
    label: 'Contact Page Title',
    defaultValue: 'Contact Us',
  },
  {
    key: 'contact_intro',
    page: 'contact',
    label: 'Contact Intro Copy',
    defaultValue:
      'Available for custom ERP and SaaS builds, website revamps, technical SEO/GEO retainers, and AI marketing automation engagements.',
    multiline: true,
  },
];

export function AdminLiveEditTab({ onNavigate, onNotify }: AdminLiveEditTabProps) {
  const { liveEdits, saveLiveText, resetLiveText, setLiveEditMode } = useCms();
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const launchVisualEditor = (path: string) => {
    setLiveEditMode(true);
    onNavigate(path);
  };

  const handleSaveSlot = async (slot: EditableSlotDef) => {
    const value = drafts[slot.key] ?? liveEdits[slot.key]?.value ?? slot.defaultValue;
    setSavingKey(slot.key);
    setErr(null);
    try {
      await saveLiveText({
        key: slot.key,
        page: slot.page,
        label: slot.label,
        value: value.trim(),
      });
      onNotify(`Saved live text override: ${slot.label}`);
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Save failed.');
    } finally {
      setSavingKey(null);
    }
  };

  const handleResetSlot = async (slot: EditableSlotDef) => {
    setSavingKey(slot.key);
    setErr(null);
    try {
      await resetLiveText(slot.key);
      setDrafts((prev) => {
        const next = { ...prev };
        delete next[slot.key];
        return next;
      });
      onNotify(`Reset to default: ${slot.label}`);
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Reset failed.');
    } finally {
      setSavingKey(null);
    }
  };

  const handleExportJson = () => {
    const payload = JSON.stringify(liveEdits, null, 2);
    const blob = new Blob([payload], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `live-edit-overrides-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <section className="border border-[#111111] bg-[#fafafa] p-5 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <h2 className="font-mono text-xs font-semibold text-[#111111]">
              VISUAL LIVE-EDIT MODE (NEON POSTGRESQL)
            </h2>
            <p className="text-xs text-[#404040] leading-relaxed">
              The lakshya1282/live-edit package runs as a local dev reverse-proxy that rewrites .tsx files on disk, which cannot execute directly inside a deployed cloud app. This workspace delivers the same click-to-edit workflow in production by persisting every inline edit to Neon PostgreSQL immediately with zero redeploy.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => launchVisualEditor('/')}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 bg-[#111111] text-white text-xs font-medium hover:bg-[#262626] cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
              Edit Home Visually
            </button>
            <button
              type="button"
              onClick={() => launchVisualEditor('/portfolio')}
              className="inline-flex items-center gap-1.5 h-9 px-3 border border-[#111111] bg-white text-xs font-medium hover:bg-[#f4f4f5] cursor-pointer"
            >
              Edit Portfolio Visually
            </button>
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 h-9 px-3 border border-[#d4d4d4] bg-white text-xs hover:border-[#111111] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export JSON
            </button>
          </div>
        </div>

        <div className="pt-1 font-mono text-[10.5px] text-[#525252]">
          Reference repo:{' '}
          <a
            href="https://github.com/lakshya1282/live-edit"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[#111111] hover:underline"
          >
            github.com/lakshya1282/live-edit
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </section>

      {err && (
        <div role="alert" className="border border-[#991b1b] bg-[#fef2f2] px-4 py-2.5 text-xs text-[#991b1b]">
          {err}
        </div>
      )}

      <div className="border border-[#111111] bg-white divide-y divide-[#e5e5e5]">
        {KNOWN_SLOTS.map((slot) => {
          const override = liveEdits[slot.key];
          const currentVal = drafts[slot.key] ?? override?.value ?? slot.defaultValue;
          const isBusy = savingKey === slot.key;

          return (
            <div key={slot.key} className="p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-mono text-[10.5px]">
                  <span className="font-semibold text-[#111111]">{slot.label.toUpperCase()}</span>
                  <span className="text-[#666666]">/{slot.page}</span>
                  <span className="text-[#666666]">· {slot.key}</span>
                  {override && (
                    <span className="px-1.5 py-0.5 bg-[#111111] text-white text-[9.5px]">
                      CUSTOM
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleSaveSlot(slot)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#111111] text-white font-mono text-[10.5px] cursor-pointer disabled:opacity-50"
                  >
                    <Save className="w-3 h-3" />
                    {isBusy ? 'Saving...' : 'Save'}
                  </button>
                  {override && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleResetSlot(slot)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#d4d4d4] hover:border-[#111111] font-mono text-[10.5px] cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Reset
                    </button>
                  )}
                </div>
              </div>

              {slot.multiline ? (
                <textarea
                  rows={3}
                  maxLength={4000}
                  value={currentVal}
                  onChange={(e) => setDrafts((p) => ({ ...p, [slot.key]: e.target.value }))}
                  className="w-full p-2.5 border border-[#d4d4d4] focus:border-[#111111] focus:outline-none bg-[#fafafa] text-xs text-[#111111] resize-y"
                />
              ) : (
                <input
                  type="text"
                  maxLength={4000}
                  value={currentVal}
                  onChange={(e) => setDrafts((p) => ({ ...p, [slot.key]: e.target.value }))}
                  className="w-full h-9 px-2.5 border border-[#d4d4d4] focus:border-[#111111] focus:outline-none bg-[#fafafa] text-xs text-[#111111]"
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

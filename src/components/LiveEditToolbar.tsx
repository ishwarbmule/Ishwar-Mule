import { Pencil, Settings2, X } from 'lucide-react';
import { useCms } from '@/src/lib/cms-context';
import { ADMIN_ROUTE_PATH } from '@/src/lib/seo-engine';

interface LiveEditToolbarProps {
  onNavigate: (path: string) => void;
}

export function LiveEditToolbar({ onNavigate }: LiveEditToolbarProps) {
  const { isAdmin, liveEditMode, setLiveEditMode, liveEdits } = useCms();
  if (!isAdmin || !liveEditMode) return null;

  const overrideCount = Object.keys(liveEdits).length;

  return (
    <aside
      aria-label="Visual live-edit controls"
      className="no-print fixed bottom-4 right-4 z-50 border border-[#111111] bg-[#111111] text-white shadow-lg flex flex-wrap items-center gap-3 px-4 py-2.5 font-mono text-[11px]"
    >
      <div className="flex items-center gap-2">
        <Pencil className="w-3.5 h-3.5 shrink-0" />
        <span className="font-semibold">LIVE EDIT ACTIVE</span>
        <span className="text-[#a3a3a3]">({overrideCount} saved)</span>
      </div>

      <span aria-hidden="true" className="text-[#525252]">|</span>

      <button
        type="button"
        onClick={() => {
          setLiveEditMode(false);
          onNavigate(ADMIN_ROUTE_PATH);
        }}
        className="inline-flex items-center gap-1 hover:underline underline-offset-4 cursor-pointer"
      >
        <Settings2 className="w-3.5 h-3.5" />
        Admin Console
      </button>

      <button
        type="button"
        onClick={() => setLiveEditMode(false)}
        className="inline-flex items-center gap-1 px-2 py-1 border border-[#525252] hover:border-white hover:bg-white hover:text-[#111111] transition-colors cursor-pointer"
      >
        <X className="w-3 h-3" />
        Exit
      </button>
    </aside>
  );
}

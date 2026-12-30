import { ExternalLink } from 'lucide-react';
import { PRODUCT_SPECS, type ProductSpecId } from '@/src/lib/resume-data';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/src/components/ui/dialog';
import { Button } from '@/src/components/ui/button';

interface ProductSpecDialogProps {
  productId: ProductSpecId | null;
  onClose: () => void;
}

export function ProductSpecDialog({ productId, onClose }: ProductSpecDialogProps) {
  const spec = productId ? PRODUCT_SPECS[productId] : null;

  return (
    <Dialog open={Boolean(spec)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        {spec && (
          <>
            <DialogHeader>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] text-[#525252]">
                <span className="font-semibold text-[#111111]">{spec.code}</span>
                <span aria-hidden="true">·</span>
                <span>{spec.status}</span>
                <span aria-hidden="true">·</span>
                <span>{spec.period}</span>
              </div>
              <DialogTitle>{spec.name}</DialogTitle>
              <DialogDescription>{spec.tagline}</DialogDescription>
            </DialogHeader>

            <div className="p-6 space-y-6 text-sm text-[#333333]">
              {/* Metric strip */}
              <div className="grid grid-cols-2 sm:grid-cols-3 border border-[#111111] divide-x divide-y divide-[#d4d4d4]">
                {spec.metrics.map((m) => (
                  <div key={m.code} className="p-3 bg-[#fafafa]">
                    <div className="font-mono text-[10px] text-[#666666]">
                      {m.code} · {m.label}
                    </div>
                    <div className="font-mono text-sm font-semibold mt-0.5 tabular text-[#111111]">
                      {m.value}
                    </div>
                  </div>
                ))}
              </div>

              {/* Overview & Stack */}
              <div className="space-y-2">
                <h3 className="font-mono text-[11px] font-semibold tracking-wider text-[#111111]">
                  Overview
                </h3>
                <p className="leading-relaxed">{spec.summary}</p>
                <p className="font-mono text-[11px] pt-1 text-[#525252]">
                  Stack: {spec.stack}
                </p>
              </div>

              {/* Architecture */}
              <div className="space-y-2 border-t border-[#e5e5e5] pt-4">
                <h3 className="font-mono text-[11px] font-semibold tracking-wider text-[#111111]">
                  Engineering Decisions
                </h3>
                <ul className="space-y-2 text-[13px] leading-relaxed list-disc pl-4 marker:text-[#111111]">
                  {spec.architectureNotes.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>
              </div>

              {/* Module Breakdown */}
              <div className="space-y-2 border-t border-[#e5e5e5] pt-4">
                <h3 className="font-mono text-[11px] font-semibold tracking-wider text-[#111111]">
                  Module Surface
                </h3>
                <div className="divide-y divide-[#e5e5e5] border border-[#d4d4d4]">
                  {spec.moduleGroups.map((group) => (
                    <div key={group.name} className="p-3.5 grid grid-cols-1 sm:grid-cols-[180px_1fr] gap-2">
                      <div className="font-mono text-[11px] font-semibold text-[#111111]">
                        {group.name} ({group.count})
                      </div>
                      <div className="text-[12.5px] leading-relaxed text-[#404040]">
                        {group.detail}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Security */}
              <div className="space-y-2 border-t border-[#e5e5e5] pt-4">
                <h3 className="font-mono text-[11px] font-semibold tracking-wider text-[#111111]">
                  Security &amp; Integrity
                </h3>
                <ul className="space-y-1.5 text-[13px] leading-relaxed list-disc pl-4 marker:text-[#111111]">
                  {spec.securityControls.map((ctrl) => (
                    <li key={ctrl}>{ctrl}</li>
                  ))}
                </ul>
              </div>

              {/* Footer */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#111111] pt-4">
                <span className="font-mono text-[11px] text-[#666666]">
                  Source: {spec.sourceDoc}
                </span>
                <div className="flex items-center gap-2">
                  {spec.liveUrl && (
                    <Button asChild size="sm">
                      <a
                        href={spec.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Visit Live Site
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </Button>
                  )}
                  <Button variant="outline" size="sm" onClick={onClose}>
                    Close
                  </Button>
                </div>
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

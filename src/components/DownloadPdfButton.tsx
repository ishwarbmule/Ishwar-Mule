import { useState } from 'react';
import { Download, Loader2 } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { downloadResumePdf } from '@/src/lib/download-pdf';
import type { HomeVariant } from '@/src/components/VariantSwitcher';

interface DownloadPdfButtonProps {
  variant: HomeVariant;
  label?: string;
  size?: 'default' | 'sm' | 'lg';
  className?: string;
  iconClassName?: string;
}

export function DownloadPdfButton({
  variant,
  label = 'Download PDF',
  size = 'sm',
  className,
  iconClassName = 'w-3.5 h-3.5',
}: DownloadPdfButtonProps) {
  const [busy, setBusy] = useState(false);

  const handleClick = async () => {
    if (busy) {
      return;
    }
    setBusy(true);
    try {
      await downloadResumePdf(variant);
    } finally {
      window.setTimeout(() => setBusy(false), 350);
    }
  };

  return (
    <Button
      type="button"
      size={size}
      onClick={handleClick}
      disabled={busy}
      className={className}
    >
      {busy ? (
        <Loader2 className={`${iconClassName} animate-spin`} />
      ) : (
        <Download className={iconClassName} />
      )}
      {busy ? 'Preparing...' : label}
    </Button>
  );
}

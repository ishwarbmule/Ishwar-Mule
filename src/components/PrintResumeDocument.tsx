import { V1A4PaperSheet } from '@/src/components/V1A4PaperSheet';

/**
 * Exact 2-page A4 monochrome drafting resume rendered during print / PDF export
 * from V1 · Spec and V1 · A4. Reuses V1A4PaperSheet 1:1.
 */
export function PrintResumeDocument() {
  return <V1A4PaperSheet mode="print" />;
}

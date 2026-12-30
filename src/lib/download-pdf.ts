import { jsPDF } from 'jspdf';
import {
  ACHIEVEMENTS,
  CERTIFICATIONS,
  CLIENT_ROSTER,
  COMPETENCY_GROUPS,
  EDUCATION,
  EXPERIENCE_ENTRIES,
  PORTFOLIO_TOTAL_SUMMARY,
  PRODUCT_SPECS,
  PROFILE,
  WEB_BUILDS,
} from '@/src/lib/resume-data';
import type { HomeVariant } from '@/src/components/VariantSwitcher';

const PDF_TARGETS: Record<HomeVariant, { url: string; filename: string }> = {
  v1: {
    url: '/Ishwar_B_Mule_Resume_V1_A4_2Pages.pdf',
    filename: 'Ishwar_B_Mule_Resume_Spec_2026.pdf',
  },
  'v1-a4': {
    url: '/Ishwar_B_Mule_Resume_V1_A4_2Pages.pdf',
    filename: 'Ishwar_B_Mule_Resume_V1_A4_2Pages.pdf',
  },
};

function hasPdfMagicHeader(bytes: Uint8Array): boolean {
  if (bytes.byteLength < 1024) {
    return false;
  }
  return (
    bytes[0] === 0x25 && // %
    bytes[1] === 0x50 && // P
    bytes[2] === 0x44 && // D
    bytes[3] === 0x46 && // F
    bytes[4] === 0x2d    // -
  );
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = filename;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 15000);
}

/**
 * Pure client-side A4 PDF generator used automatically whenever the static .pdf URL
 * is unreachable, blocked by proxy auth, or returned as non-PDF HTML bytes.
 * Guarantees a genuine %PDF- binary file opens cleanly in every PDF viewer.
 */
function buildFallbackPdfBlob(): Blob {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 14;
  const maxWidth = pageWidth - marginX * 2;
  const accent: [number, number, number] = [17, 17, 17];

  let y = 14;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 14) {
      doc.addPage();
      y = 14;
    }
  };

  const writeSectionHeading = (title: string) => {
    ensureSpace(12);
    y += 2;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(accent[0], accent[1], accent[2]);
    doc.text(title.toUpperCase(), marginX, y);
    y += 1.8;
    doc.setDrawColor(accent[0], accent[1], accent[2]);
    doc.setLineWidth(0.45);
    doc.line(marginX, y, pageWidth - marginX, y);
    y += 4.2;
    doc.setTextColor(35, 35, 35);
  };

  const writeWrapped = (
    text: string,
    size: number,
    bold = false,
    indent = 0,
    color: [number, number, number] = [40, 40, 40],
    gapAfter = 1.6,
  ) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(size);
    doc.setTextColor(color[0], color[1], color[2]);
    const lines = doc.splitTextToSize(text, maxWidth - indent) as string[];
    const lineHeight = size * 0.43;
    for (const line of lines) {
      ensureSpace(lineHeight + 1);
      doc.text(line, marginX + indent, y);
      y += lineHeight;
    }
    y += gapAfter;
  };

  // Monochrome Header
  doc.setTextColor(17, 17, 17);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(19);
  doc.text(PROFILE.fullName, marginX, y);
  y += 5.5;
  doc.setFontSize(9.5);
  doc.text(PROFILE.headline, marginX, y);
  y += 4.5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(80, 80, 80);
  doc.text(
    `${PROFILE.phone}  |  ${PROFILE.email}  |  ${PROFILE.location}  |  ${PROFILE.linkedinLabel}`,
    marginX,
    y,
  );
  y += 3;
  doc.setDrawColor(17, 17, 17);
  doc.setLineWidth(0.6);
  doc.line(marginX, y, pageWidth - marginX, y);
  y += 5.5;

  writeSectionHeading('Professional Summary');
  writeWrapped(PROFILE.summary, 8.2, false, 0, [50, 50, 50], 2.5);

  writeSectionHeading('Professional Experience');
  for (const role of EXPERIENCE_ENTRIES) {
    ensureSpace(role.highlights.length > 3 ? 28 : 22);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(accent[0], accent[1], accent[2]);
    doc.text(role.role, marginX, y);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(80, 80, 80);
    doc.text(role.period, pageWidth - marginX, y, { align: 'right' });
    y += 3.8;
    writeWrapped(`${role.company}  |  ${role.locationAndType}`, 7.8, false, 0, [85, 85, 85], 1.2);
    for (const bullet of role.highlights) {
      writeWrapped(`- ${bullet}`, 7.8, false, 2.5, [45, 45, 45], 0.9);
    }
    y += 1.8;
  }

  writeSectionHeading('Flagship Software Builds (May to Dec 2026)');
  for (const spec of [PRODUCT_SPECS['dmk-erp'], PRODUCT_SPECS['de-cpm'], PRODUCT_SPECS.techguild]) {
    writeWrapped(`${spec.code}  |  ${spec.name} (${spec.status})`, 8.2, true, 0, [17, 17, 17], 0.8);
    writeWrapped(spec.summary, 7.6, false, 2, [55, 55, 55], 1.8);
  }

  writeSectionHeading('Web Design & Revamp Portfolio (May to Dec 2026)');
  for (const site of WEB_BUILDS) {
    writeWrapped(`${site.title} (${site.categoryLabel})  |  ${site.url}`, 7.6, true, 0, accent, 0.3);
    writeWrapped(site.description, 7.2, false, 2, [65, 65, 65], 1.0);
  }

  writeSectionHeading('Core Skills');
  for (const group of COMPETENCY_GROUPS) {
    writeWrapped(`${group.title}: ${group.items.join(', ')}`, 7.6, false, 0, [45, 45, 45], 1.1);
  }

  writeSectionHeading('Education, Certifications & Achievements');
  writeWrapped(
    `Education: ${EDUCATION.map((e) => `${e.title} (${e.issuer})`).join(' | ')}`,
    7.6,
    false,
    0,
    [45, 45, 45],
    1,
  );
  writeWrapped(
    `Certifications: ${CERTIFICATIONS.map((c) => `${c.title} (${c.issuer})`).join(' | ')}`,
    7.6,
    false,
    0,
    [45, 45, 45],
    1,
  );
  writeWrapped(
    `Achievements: ${ACHIEVEMENTS.map((a) => `${a.title} (${a.issuer})`).join(' | ')}`,
    7.6,
    false,
    0,
    [45, 45, 45],
    1.5,
  );

  writeSectionHeading(`Key Clients & Projects (${PORTFOLIO_TOTAL_SUMMARY.totalLabel})`);
  writeWrapped(`Overseas (US, UK, UAE): ${CLIENT_ROSTER.us.join(', ')}`, 7.5, false, 0, [45, 45, 45], 1);
  writeWrapped(`India: ${CLIENT_ROSTER.india.join(', ')}, Matisha Dotcom`, 7.5, false, 0, [45, 45, 45], 1);

  return doc.output('blob');
}

export async function downloadResumePdf(variant: HomeVariant): Promise<'static' | 'generated'> {
  const target = PDF_TARGETS[variant];

  try {
    const res = await fetch(target.url, {
      credentials: 'include',
      cache: 'no-store',
    });

    if (res.ok) {
      const arrayBuffer = await res.arrayBuffer();
      const bytes = new Uint8Array(arrayBuffer);
      if (hasPdfMagicHeader(bytes)) {
        const blob = new Blob([bytes], { type: 'application/pdf' });
        triggerBlobDownload(blob, target.filename);
        return 'static';
      }
    }
  } catch {
    // Fall through cleanly to in-memory jsPDF generation.
  }

  const fallbackBlob = buildFallbackPdfBlob();
  triggerBlobDownload(fallbackBlob, target.filename);
  return 'generated';
}

export function getPdfHref(variant: HomeVariant): string {
  return PDF_TARGETS[variant].url;
}

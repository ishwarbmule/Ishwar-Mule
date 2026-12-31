import { useState } from 'react';
import { Mail, MapPin, Phone, ExternalLink } from 'lucide-react';
import { KEY_VARIABLES, PROFILE } from '@/src/lib/resume-data';
import { LiveText } from '@/src/components/LiveText';

export function TitleBlock() {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <section
      id="summary"
      aria-label="Resume header and document title block"
      className="dwg-frame bg-white print-avoid-break"
    >
      {/* Upper grid: Identity + Portrait + Drafting Metadata */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_240px_280px] border-b border-[#111111]">
        {/* Cell 1: Name, Role, Summary */}
        <div className="p-6 md:p-7 flex flex-col justify-between gap-5 border-b lg:border-b-0 lg:border-r border-[#111111]">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] text-[#525252]">
              <span>DOC. {PROFILE.docNumber}</span>
              <span aria-hidden="true">·</span>
              <span>{PROFILE.revision}</span>
              <span aria-hidden="true">·</span>
              <span>{PROFILE.periodLabel}</span>
            </div>

            <h1 className="text-[clamp(2rem,3.6vw,3.1rem)] font-semibold tracking-tight leading-[1.06] text-[#111111] text-balance">
              <LiveText
                editKey="home_fullname"
                page="home"
                label="Hero Name"
                defaultValue={PROFILE.fullName}
              />
            </h1>

            <p className="text-sm md:text-[15px] font-medium text-[#111111]">
              <LiveText
                editKey="home_headline"
                page="home"
                label="Hero Headline"
                defaultValue={PROFILE.headline}
              />
            </p>

            <p className="text-xs text-[#525252] leading-relaxed max-w-2xl">
              <LiveText
                editKey="home_subline"
                page="home"
                label="Hero Subline"
                defaultValue={PROFILE.subline}
                multiline
              />
            </p>
          </div>

          <p className="text-sm text-[#333333] leading-[1.6] max-w-[68ch] pt-3 border-t border-[#e5e5e5]">
            <LiveText
              editKey="home_summary"
              page="home"
              label="Executive Summary"
              defaultValue={PROFILE.summary}
              multiline
            />
          </p>
        </div>

        {/* Cell 2: Framed Portrait with Drafting Reticle Ticks */}
        <div className="p-5 flex flex-col items-center justify-center gap-2.5 bg-[#fafafa] border-b lg:border-b-0 lg:border-r border-[#111111]">
          <div className="relative w-36 h-44 lg:w-44 lg:h-52 border border-[#111111] bg-white p-1.5">
            {/* Drafting corner registration marks */}
            <span aria-hidden="true" className="absolute -top-1.5 -left-1.5 w-2.5 h-2.5 border-t border-l border-[#111111]" />
            <span aria-hidden="true" className="absolute -top-1.5 -right-1.5 w-2.5 h-2.5 border-t border-r border-[#111111]" />
            <span aria-hidden="true" className="absolute -bottom-1.5 -left-1.5 w-2.5 h-2.5 border-b border-l border-[#111111]" />
            <span aria-hidden="true" className="absolute -bottom-1.5 -right-1.5 w-2.5 h-2.5 border-b border-r border-[#111111]" />

            {!imgFailed ? (
              <img
                src={PROFILE.photoPath}
                alt="Portrait photograph of Ishwar B. Mule"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover object-top media-gray-hover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-[#f4f4f5] font-mono text-lg font-medium text-[#111111]">
                IM
              </div>
            )}
          </div>
          <span className="font-mono text-[10px] text-[#666666] tracking-wide">
            FIG. 01 · PORTRAIT REF
          </span>
        </div>

        {/* Cell 3: Structured Title Block Spec Cells */}
        <div className="grid grid-cols-2 lg:grid-cols-1 divide-y divide-[#111111] text-xs bg-white">
          <div className="p-3.5 col-span-2 lg:col-span-1 flex flex-col gap-1">
            <span className="font-mono text-[10px] text-[#666666]">CONTACT</span>
            <a
              href={`tel:${PROFILE.phone.replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-2 text-[#111111] hover:underline font-mono text-[12px] tabular"
            >
              <Phone className="w-3.5 h-3.5 text-[#525252] shrink-0" />
              {PROFILE.phone}
            </a>
            <a
              href={`mailto:${PROFILE.email}`}
              className="inline-flex items-center gap-2 text-[#111111] hover:underline font-mono text-[11px] break-all"
            >
              <Mail className="w-3.5 h-3.5 text-[#525252] shrink-0" />
              {PROFILE.email}
            </a>
          </div>

          <div className="p-3.5 flex flex-col gap-1 border-r lg:border-r-0 border-[#111111]">
            <span className="font-mono text-[10px] text-[#666666]">LOCATION</span>
            <span className="inline-flex items-center gap-1.5 text-[#111111] text-[12px]">
              <MapPin className="w-3.5 h-3.5 text-[#525252] shrink-0" />
              {PROFILE.location}
            </span>
          </div>

          <div className="p-3.5 flex flex-col gap-1">
            <span className="font-mono text-[10px] text-[#666666]">LINKEDIN</span>
            <a
              href={PROFILE.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[#111111] hover:underline font-mono text-[11px] truncate"
            >
              {PROFILE.linkedinLabel}
              <ExternalLink className="w-3 h-3 text-[#525252] shrink-0" />
            </a>
          </div>

          <div className="col-span-2 lg:col-span-1 grid grid-cols-3 divide-x divide-[#111111]">
            <div className="p-3 flex flex-col gap-0.5">
              <span className="font-mono text-[10px] text-[#666666]">SHEET</span>
              <span className="font-mono text-[11px] font-medium tabular">01 / 02</span>
            </div>
            <div className="p-3 flex flex-col gap-0.5">
              <span className="font-mono text-[10px] text-[#666666]">MODE</span>
              <span className="font-mono text-[11px] font-medium">A4 / WEB</span>
            </div>
            <div className="p-3 flex flex-col gap-0.5">
              <span className="font-mono text-[10px] text-[#666666]">TRACK</span>
              <span className="font-mono text-[11px] font-medium">ENG+GTM</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom strip: 6 key variables modeled after dimensional-drawing title blocks */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 divide-x divide-y lg:divide-y-0 divide-[#111111] bg-[#fafafa]">
        {KEY_VARIABLES.map((metric) => (
          <div key={metric.code} className="p-3.5 md:p-4 flex flex-col gap-0.5">
            <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-[#666666]">
              <span>{metric.code}</span>
              <span className="truncate">{metric.label}</span>
            </div>
            <div className="font-mono text-lg md:text-xl font-semibold text-[#111111] tabular tracking-tight">
              {metric.value}
            </div>
            <div className="font-mono text-[10px] text-[#525252] truncate">
              {metric.formulaNote}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

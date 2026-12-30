import { PRODUCT_SPECS, type ProductSpecId } from '@/src/lib/resume-data';
import { Button } from '@/src/components/ui/button';
import { ArrowUpRight } from 'lucide-react';

interface BlueprintSheetsProps {
  onOpenSpec: (id: ProductSpecId) => void;
}

export function BlueprintSheets({ onOpenSpec }: BlueprintSheetsProps) {
  return (
    <div id="blueprints" className="space-y-8 dwg-reveal">
      {/* SHEET 01: DMK-ERP-001 */}
      <article className="dwg-frame bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 border-b border-[#111111] bg-[#fafafa]">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-mono text-xs font-semibold text-[#111111]">
              DMK-ERP-001
            </span>
            <span aria-hidden="true" className="text-[#a3a3a3]">·</span>
            <h2 className="text-sm font-medium text-[#111111]">
              DMK Mart ERP &amp; B2B System Architecture
            </h2>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onOpenSpec('dmk-erp')}
          >
            Open Full Spec
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Button>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px]">
          <div className="overflow-x-auto p-4 md:p-5 dwg-grid-paper border-b xl:border-b-0 xl:border-r border-[#111111]">
            <svg
              viewBox="0 0 920 380"
              className="w-full min-w-[700px] h-auto block"
              role="img"
              aria-label="Dimensional architectural schematic of DMK Mart ERP showing three-way stock truth, dual tax modes, API layer, and B2B storefront connection"
            >
              <defs>
                <marker
                  id="arrow-erp"
                  viewBox="0 0 8 8"
                  refX="7"
                  refY="4"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 7 4 L 0 7 z" fill="#111111" />
                </marker>
                <pattern
                  id="hatch-erp"
                  width="6"
                  height="6"
                  patternUnits="userSpaceOnUse"
                  patternTransform="rotate(45)"
                >
                  <line x1="0" y1="0" x2="0" y2="6" stroke="#c8c8c8" strokeWidth="1" />
                </pattern>
              </defs>

              {/* Sheet inner drafting border */}
              <rect x="8" y="8" width="904" height="364" fill="#ffffff" stroke="#111111" strokeWidth="1.2" rx="4" />

              {/* Top overall dimension line W1 */}
              <line x1="56" y1="44" x2="864" y2="44" stroke="#111111" strokeWidth="0.7" markerStart="url(#arrow-erp)" markerEnd="url(#arrow-erp)" />
              <line x1="56" y1="36" x2="56" y2="68" stroke="#111111" strokeWidth="0.55" />
              <line x1="864" y1="36" x2="864" y2="68" stroke="#111111" strokeWidth="0.55" />
              <rect x="346" y="34" width="228" height="18" fill="#ffffff" />
              <text x="460" y="47" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="10.5" fill="#111111">
                W1 · SYSTEM SPAN = 62 TABLES
              </text>

              {/* Client surface layer */}
              <rect x="56" y="76" width="230" height="72" fill="#f5f5f5" stroke="#111111" strokeWidth="1.4" />
              <text x="171" y="102" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="11" fontWeight="600" fill="#111111">
                B2B STOREFRONT
              </text>
              <text x="171" y="119" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="9.5" fill="#525252">
                b2b.dmkmart.com · 4,700+ SKUs
              </text>
              <text x="171" y="134" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="9" fill="#525252">
                5-tier pricing · doorstep delivery
              </text>

              <rect x="330" y="76" width="260" height="72" fill="#ffffff" stroke="#111111" strokeWidth="1.4" />
              <text x="460" y="102" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="11" fontWeight="600" fill="#111111">
                ERP SHELL · 46 VIEWS
              </text>
              <text x="460" y="119" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="9.5" fill="#525252">
                Next.js 16 · shadcn/ui · EN/HI/MR
              </text>
              <text x="460" y="134" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="9" fill="#525252">
                Owner + Company dual login gate
              </text>

              <rect x="634" y="76" width="230" height="72" fill="#f5f5f5" stroke="#111111" strokeWidth="1.4" strokeDasharray="5 3" />
              <text x="749" y="102" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="11" fontWeight="600" fill="#111111">
                STAFF PORTALS
              </text>
              <text x="749" y="119" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="9.5" fill="#525252">
                Sales · Warehouse · Verification
              </text>
              <text x="749" y="134" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="9" fill="#525252">
                PDF order parser · Ctrl+Space+H
              </text>

              {/* Connecting lines down to API envelope */}
              <line x1="171" y1="148" x2="171" y2="178" stroke="#111111" strokeWidth="0.9" markerEnd="url(#arrow-erp)" />
              <line x1="460" y1="148" x2="460" y2="178" stroke="#111111" strokeWidth="0.9" markerEnd="url(#arrow-erp)" />
              <line x1="749" y1="148" x2="749" y2="178" stroke="#111111" strokeWidth="0.9" markerEnd="url(#arrow-erp)" />

              {/* API Envelope (dash-dot) */}
              <rect x="56" y="182" width="808" height="58" fill="#ffffff" stroke="#111111" strokeWidth="1.2" strokeDasharray="10 3 2 3" />
              <text x="76" y="206" fontFamily="IBM Plex Mono, monospace" fontSize="10.5" fontWeight="600" fill="#111111">
                R1 · API LAYER · /api/v1/** (194 ROUTE FILES)
              </text>
              <text x="76" y="224" fontFamily="IBM Plex Mono, monospace" fontSize="9.2" fill="#525252">
                resolveFirm (60s TTL) · assertFirmScopedSession · postJournal (balanced) · IST +05:30 lock · runtime ALTER guards
              </text>
              {/* Boxed note [1] */}
              <rect x="830" y="196" width="20" height="20" fill="#ffffff" stroke="#111111" strokeWidth="1" />
              <text x="840" y="210" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="10" fontWeight="600" fill="#111111">1</text>

              {/* Connecting lines to 3-way stock truth + DB */}
              <line x1="210" y1="240" x2="210" y2="268" stroke="#111111" strokeWidth="0.9" markerEnd="url(#arrow-erp)" />
              <line x1="460" y1="240" x2="460" y2="268" stroke="#111111" strokeWidth="0.9" markerEnd="url(#arrow-erp)" />
              <line x1="710" y1="240" x2="710" y2="268" stroke="#111111" strokeWidth="0.9" markerEnd="url(#arrow-erp)" />

              {/* Three-way stock truth hatched base */}
              <rect x="56" y="272" width="530" height="62" fill="url(#hatch-erp)" stroke="#111111" strokeWidth="1.2" />
              <rect x="68" y="282" width="156" height="42" fill="#ffffff" stroke="#111111" strokeWidth="1" />
              <text x="146" y="300" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="10" fontWeight="600" fill="#111111">BOOK</text>
              <text x="146" y="315" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="8.5" fill="#525252">Product.stockQuantity</text>

              <text x="234" y="307" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="12" fontWeight="600" fill="#111111">==</text>

              <rect x="244" y="282" width="156" height="42" fill="#ffffff" stroke="#111111" strokeWidth="1" />
              <text x="322" y="300" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="10" fontWeight="600" fill="#111111">PLACEMENT</text>
              <text x="322" y="315" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="8.5" fill="#525252">Sigma WarehouseStock</text>

              <text x="410" y="307" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="12" fontWeight="600" fill="#111111">==</text>

              <rect x="420" y="282" width="154" height="42" fill="#ffffff" stroke="#111111" strokeWidth="1" />
              <text x="497" y="300" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="10" fontWeight="600" fill="#111111">LEDGER</text>
              <text x="497" y="315" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="8.5" fill="#525252">Sigma InventoryMovement</text>

              {/* Production DB box */}
              <rect x="610" y="272" width="254" height="62" fill="#f5f5f5" stroke="#111111" strokeWidth="1.4" />
              <text x="737" y="294" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="10.5" fontWeight="600" fill="#111111">
                MYSQL / MARIADB PROD
              </text>
              <text x="737" y="310" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="9" fill="#525252">
                26,142 rows verified (Neon -&gt; MySQL)
              </text>
              <text x="737" y="324" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="9" fill="#525252">
                SQLite dev mirror · utf8mb4
              </text>

              {/* Boxed note [2] */}
              <rect x="60" y="343" width="16" height="16" fill="#ffffff" stroke="#111111" strokeWidth="0.9" />
              <text x="68" y="355" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="9" fill="#111111">2</text>
              <text x="84" y="355" fontFamily="IBM Plex Mono, monospace" fontSize="9" fill="#525252">
                Self-heal guards probe information_schema on first request. No manual prisma db push in prod.
              </text>
            </svg>
          </div>

          {/* Right Variable Spec Table */}
          <div className="p-5 flex flex-col justify-between bg-white gap-5">
            <div>
              <h3 className="font-mono text-[10.5px] font-semibold text-[#111111] pb-2 border-b border-[#111111]">
                SPECIFICATION TABLE · DMK-ERP-001
              </h3>
              <dl className="divide-y divide-[#e5e5e5] font-mono text-[11px]">
                {PRODUCT_SPECS['dmk-erp'].metrics.map((m) => (
                  <div key={m.code} className="py-2 flex items-baseline justify-between gap-3">
                    <dt className="text-[#525252] whitespace-nowrap">
                      <span className="font-semibold text-[#111111] mr-2">{m.code}</span>
                      {m.label}
                    </dt>
                    <dd className="text-[#111111] font-medium text-right tabular whitespace-nowrap">{m.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="border-t border-[#e5e5e5] pt-3 space-y-1.5 text-[11px] text-[#525252] leading-relaxed">
              <p><strong className="font-mono text-[#111111]">[1]</strong> All mutating routes validate firm ownership server-side and invalidate firm cache.</p>
              <p><strong className="font-mono text-[#111111]">[2]</strong> Drift signature (book == shelf != ledger) triggers guarded self-repair.</p>
            </div>
          </div>
        </div>
      </article>

      {/* SHEET 02: DE-CPM-001 */}
      <article className="dwg-frame bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 border-b border-[#111111] bg-[#fafafa]">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-mono text-xs font-semibold text-[#111111]">
              DE-CPM-001
            </span>
            <span aria-hidden="true" className="text-[#a3a3a3]">·</span>
            <h2 className="text-sm font-medium text-[#111111]">
              DE-CPM 6-Stage Material Pipeline &amp; Edition Routing
            </h2>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onOpenSpec('de-cpm')}
          >
            Open Full Spec
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Button>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px]">
          <div className="overflow-x-auto p-4 md:p-5 dwg-grid-paper border-b xl:border-b-0 xl:border-r border-[#111111]">
            <svg
              viewBox="0 0 920 350"
              className="w-full min-w-[700px] h-auto block"
              role="img"
              aria-label="Dimensional schematic of DE-CPM 6-stage material-to-money pipeline, financial blindness edge, and three isolated database editions"
            >
              <defs>
                <marker
                  id="arrow-cpm"
                  viewBox="0 0 8 8"
                  refX="7"
                  refY="4"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 7 4 L 0 7 z" fill="#111111" />
                </marker>
              </defs>

              <rect x="8" y="8" width="904" height="334" fill="#ffffff" stroke="#111111" strokeWidth="1.2" rx="4" />

              {/* Section Header */}
              <text x="36" y="42" fontFamily="IBM Plex Mono, monospace" fontSize="10.5" fontWeight="600" fill="#111111">
                VIEW A · MATERIAL-TO-MONEY PIPELINE (ENTRY-EK-BAAR)
              </text>
              <line x1="36" y1="50" x2="884" y2="50" stroke="#d4d4d4" strokeWidth="0.7" />

              {/* 6 Stages */}
              {[
                { x: 36, num: '01', title: 'REQUEST', sub: 'Admin / Eng + Vendor' },
                { x: 180, num: '02', title: 'ACCEPT', sub: 'Vendor App notify' },
                { x: 324, num: '03', title: 'DISPATCH', sub: 'Vehicle + Invoice' },
                { x: 468, num: '04', title: 'TRANSIT', sub: 'Live arrival alert' },
                { x: 612, num: '05', title: 'RECEIPT', sub: 'Pricing-blind photo', dash: true },
                { x: 756, num: '06', title: 'APPROVAL', sub: 'Auto-post ledger' },
              ].map((st, idx) => (
                <g key={st.num}>
                  <rect
                    x={st.x}
                    y="72"
                    width="126"
                    height="74"
                    fill={st.dash ? '#f4f4f5' : '#ffffff'}
                    stroke="#111111"
                    strokeWidth="1.3"
                    strokeDasharray={st.dash ? '4 3' : undefined}
                  />
                  <text x={st.x + 10} y="92" fontFamily="IBM Plex Mono, monospace" fontSize="9.5" fill="#666666">
                    STG-{st.num}
                  </text>
                  <text x={st.x + 63} y="114" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="11" fontWeight="600" fill="#111111">
                    {st.title}
                  </text>
                  <text x={st.x + 63} y="132" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="8.8" fill="#525252">
                    {st.sub}
                  </text>
                  {idx < 5 && (
                    <line
                      x1={st.x + 126}
                      y1="109"
                      x2={st.x + 144}
                      y2="109"
                      stroke="#111111"
                      strokeWidth="1"
                      markerEnd="url(#arrow-cpm)"
                    />
                  )}
                </g>
              ))}

              {/* Financial Blindness Note Box under Stage 05 */}
              <line x1="675" y1="146" x2="675" y2="174" stroke="#111111" strokeWidth="0.7" />
              <rect x="576" y="174" width="198" height="26" fill="#fafafa" stroke="#111111" strokeWidth="0.9" />
              <text x="675" y="191" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="8.8" fill="#111111">
                [3] MONEY STRIPPED AT SERVER EDGE
              </text>

              {/* View B: Edition Routing */}
              <text x="36" y="230" fontFamily="IBM Plex Mono, monospace" fontSize="10.5" fontWeight="600" fill="#111111">
                VIEW B · ASYNCLOCALSTORAGE EDITION ISOLATION (1 CODEBASE -&gt; 3 DB FILES)
              </text>
              <line x1="36" y1="238" x2="884" y2="238" stroke="#d4d4d4" strokeWidth="0.7" />

              <rect x="36" y="256" width="210" height="58" fill="#111111" stroke="#111111" strokeWidth="1.2" />
              <text x="141" y="281" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="10.5" fontWeight="600" fill="#ffffff">
                SESSION TOKEN (ed)
              </text>
              <text x="141" y="298" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="8.8" fill="#d4d4d4">
                HMAC cookie · 12h expiry
              </text>

              {/* Routing arrows */}
              <line x1="246" y1="285" x2="296" y2="285" stroke="#111111" strokeWidth="0.9" markerEnd="url(#arrow-cpm)" />

              <rect x="300" y="256" width="180" height="58" fill="#ffffff" stroke="#111111" strokeWidth="1.2" />
              <text x="390" y="278" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="10" fontWeight="600" fill="#111111">
                LIVE DEMO
              </text>
              <text x="390" y="294" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="8.8" fill="#525252">
                db/demo.db · /login
              </text>
              <text x="390" y="307" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="8" fill="#666666">
                decpm_session
              </text>

              <rect x="502" y="256" width="180" height="58" fill="#f5f5f5" stroke="#111111" strokeWidth="1.2" />
              <text x="592" y="278" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="10" fontWeight="600" fill="#111111">
                ONE-TIME LICENSE
              </text>
              <text x="592" y="294" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="8.8" fill="#525252">
                db/one-time.db · /activate
              </text>
              <text x="592" y="307" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="8" fill="#666666">
                decpm_ot_session
              </text>

              <rect x="704" y="256" width="180" height="58" fill="#ffffff" stroke="#111111" strokeWidth="1.2" strokeDasharray="6 3" />
              <text x="794" y="278" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="10" fontWeight="600" fill="#111111">
                CLOUD SAAS
              </text>
              <text x="794" y="294" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="8.8" fill="#525252">
                db/saas.db · /super
              </text>
              <text x="794" y="307" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="8" fill="#666666">
                decpm_saas_session
              </text>
            </svg>
          </div>

          <div className="p-5 flex flex-col justify-between bg-white gap-5">
            <div>
              <h3 className="font-mono text-[10.5px] font-semibold text-[#111111] pb-2 border-b border-[#111111]">
                SPECIFICATION TABLE · DE-CPM-001
              </h3>
              <dl className="divide-y divide-[#e5e5e5] font-mono text-[11px]">
                {PRODUCT_SPECS['de-cpm'].metrics.map((m) => (
                  <div key={m.code} className="py-2 flex items-baseline justify-between gap-3">
                    <dt className="text-[#525252] whitespace-nowrap">
                      <span className="font-semibold text-[#111111] mr-2">{m.code}</span>
                      {m.label}
                    </dt>
                    <dd className="text-[#111111] font-medium text-right tabular whitespace-nowrap">{m.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="border-t border-[#e5e5e5] pt-3 space-y-1.5 text-[11px] text-[#525252] leading-relaxed">
              <p><strong className="font-mono text-[#111111]">[3]</strong> SITE_ENGINEER, SUPERVISOR, and MACHINE_OPERATOR never receive pricing JSON fields.</p>
              <p><strong className="font-mono text-[#111111]">[4]</strong> Non-GST firms hide the entire Tax &amp; Compliance group automatically.</p>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}

import { useState } from 'react';
import { Check, Copy, ExternalLink, Mail, MapPin, Phone, Send } from 'lucide-react';
import { PROFILE } from '@/src/lib/resume-data';
import { resolveMediaUrl } from '@/src/lib/media-resolver';
import { submitPublicLead } from '@/src/lib/cms-store';
import { LiveText } from '@/src/components/LiveText';

interface FormState {
  name: string;
  email: string;
  phone: string;
  company: string;
  topic: string;
  message: string;
}

const TOPICS = [
  'Custom ERP / SaaS Development',
  'Website Design & Rebuild',
  'SEO, GEO & Paid Media Growth',
  'AI Automation & Calling Workflows',
  'General Inquiry',
];

export function ContactPage() {
  const [form, setForm] = useState<FormState>({
    name: '',
    email: '',
    phone: '',
    company: '',
    topic: TOPICS[0],
    message: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [receiptSent, setReceiptSent] = useState(false);
  const [prepared, setPrepared] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [portraitFailed, setPortraitFailed] = useState(false);

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 2000);
    } catch {
      setCopiedKey(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError('Enter your name, email address, and project message before submitting.');
      setPrepared(false);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Enter a valid email address.');
      setPrepared(false);
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const result = await submitPublicLead({
        name: form.name,
        email: form.email,
        phone: form.phone,
        company: form.company,
        topic: form.topic,
        message: form.message,
        sourcePage: '/contact',
      });
      setSubmittedId(result.id);
      setReceiptSent(result.receiptSent);
      setPrepared(true);
    } catch {
      setSubmittedId(null);
      setReceiptSent(false);
      setPrepared(true);
      setError('Could not save online right now. Use the prepared email draft below to send directly.');
    } finally {
      setSubmitting(false);
    }
  };

  const mailtoSubject = encodeURIComponent(`[${form.topic}] Inquiry from ${form.name.trim() || 'Website Visitor'}`);
  const mailtoBody = encodeURIComponent(
    `Name: ${form.name.trim()}\nEmail: ${form.email.trim()}\nPhone: ${form.phone.trim()}\nCompany: ${form.company.trim()}\nTopic: ${form.topic}\n\n${form.message.trim()}`,
  );
  const mailtoHref = `mailto:${PROFILE.email}?subject=${mailtoSubject}&body=${mailtoBody}`;

  const draftText = `To: ${PROFILE.email}\nSubject: [${form.topic}] Inquiry from ${form.name.trim()}\n\nName: ${form.name.trim()}\nEmail: ${form.email.trim()}\nPhone: ${form.phone.trim()}\nCompany: ${form.company.trim()}\n\n${form.message.trim()}`;

  return (
    <div className="space-y-8 dwg-reveal">
      {/* Page Title Block */}
      <section className="dwg-frame bg-white p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2.5 max-w-2xl">
          <div className="font-mono text-[11px] text-[#525252]">
            SHEET CNT-01 · DIRECT INQUIRIES · REMOTE WORLDWIDE
          </div>
          <h1 className="text-[clamp(1.85rem,3.2vw,2.6rem)] font-semibold tracking-tight leading-[1.08] text-[#111111] text-balance">
            <LiveText
              editKey="contact_title"
              page="contact"
              label="Contact Page Title"
              defaultValue="Contact Us"
            />
          </h1>
          <p className="text-sm text-[#404040] leading-relaxed">
            <LiveText
              editKey="contact_intro"
              page="contact"
              label="Contact Intro Copy"
              defaultValue="Available for custom ERP and SaaS builds, website revamps, technical SEO/GEO retainers, and AI marketing automation engagements."
              multiline
            />
          </p>
        </div>

        <div className="group flex items-center gap-3.5 shrink-0 border border-[#111111] p-2.5 bg-[#fafafa]">
          <div className="w-16 h-16 border border-[#111111] bg-white overflow-hidden">
            {!portraitFailed ? (
              <img
                src={resolveMediaUrl(PROFILE.photoPath, { width: 320 })}
                alt={PROFILE.fullName}
                referrerPolicy="no-referrer"
                onError={() => setPortraitFailed(true)}
                className="w-full h-full object-cover object-top media-gray-hover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center font-mono text-sm font-semibold">
                IM
              </div>
            )}
          </div>
          <div className="pr-2 space-y-0.5 text-xs">
            <div className="font-semibold text-[#111111]">{PROFILE.fullName}</div>
            <div className="text-[#525252]">{PROFILE.location}</div>
            <div className="font-mono text-[10.5px] text-[#666666]">IST (UTC+05:30)</div>
          </div>
        </div>
      </section>

      {/* Main Split: Form + Spec Contact Rail */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.25fr_1fr] border border-[#111111] bg-white">
        {/* Form Column */}
        <section className="p-6 md:p-8 lg:border-r border-[#111111] space-y-5">
          <div className="space-y-1 border-b border-[#111111] pb-3">
            <h2 className="font-mono text-xs font-semibold text-[#111111]">01. PROJECT BRIEF FORM</h2>
            <p className="text-xs text-[#525252]">
              Submit your inquiry directly into the leads inbox for fast review, or open the prefilled email draft afterward.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <span className="font-mono text-[10.5px] font-medium text-[#111111]">FULL NAME *</span>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={form.name}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, name: e.target.value }));
                    setPrepared(false);
                    setSubmittedId(null);
                  }}
                  placeholder="Your name"
                  className="w-full h-10 px-3 bg-white border border-[#111111] focus:outline-2 focus:outline-offset-1 focus:outline-[#111111] text-sm text-[#111111] placeholder:text-[#737373]"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="font-mono text-[10.5px] font-medium text-[#111111]">EMAIL ADDRESS *</span>
                <input
                  type="email"
                  required
                  maxLength={200}
                  value={form.email}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, email: e.target.value }));
                    setPrepared(false);
                    setSubmittedId(null);
                  }}
                  placeholder="you@company.com"
                  className="w-full h-10 px-3 bg-white border border-[#111111] focus:outline-2 focus:outline-offset-1 focus:outline-[#111111] text-sm text-[#111111] placeholder:text-[#737373]"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <span className="font-mono text-[10.5px] font-medium text-[#111111]">PHONE / WHATSAPP</span>
                <input
                  type="tel"
                  maxLength={40}
                  value={form.phone}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, phone: e.target.value }));
                    setPrepared(false);
                    setSubmittedId(null);
                  }}
                  placeholder="+91 ..."
                  className="w-full h-10 px-3 bg-white border border-[#111111] focus:outline-2 focus:outline-offset-1 focus:outline-[#111111] text-sm text-[#111111] placeholder:text-[#737373]"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="font-mono text-[10.5px] font-medium text-[#111111]">COMPANY / BRAND</span>
                <input
                  type="text"
                  maxLength={140}
                  value={form.company}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, company: e.target.value }));
                    setPrepared(false);
                    setSubmittedId(null);
                  }}
                  placeholder="Optional"
                  className="w-full h-10 px-3 bg-white border border-[#111111] focus:outline-2 focus:outline-offset-1 focus:outline-[#111111] text-sm text-[#111111] placeholder:text-[#737373]"
                />
              </label>
            </div>

            <label className="block space-y-1.5">
              <span className="font-mono text-[10.5px] font-medium text-[#111111]">ENGAGEMENT TOPIC</span>
              <select
                value={form.topic}
                onChange={(e) => {
                  setForm((prev) => ({ ...prev, topic: e.target.value }));
                  setPrepared(false);
                  setSubmittedId(null);
                }}
                className="w-full h-10 px-3 bg-white border border-[#111111] focus:outline-2 focus:outline-offset-1 focus:outline-[#111111] text-sm text-[#111111]"
              >
                {TOPICS.map((topic) => (
                  <option key={topic} value={topic}>
                    {topic}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="font-mono text-[10.5px] font-medium text-[#111111]">PROJECT DETAILS *</span>
              <textarea
                required
                rows={5}
                maxLength={5000}
                value={form.message}
                onChange={(e) => {
                  setForm((prev) => ({ ...prev, message: e.target.value }));
                  setPrepared(false);
                  setSubmittedId(null);
                }}
                placeholder="Share scope, target market, timeline, and goals."
                className="w-full p-3 bg-white border border-[#111111] focus:outline-2 focus:outline-offset-1 focus:outline-[#111111] text-sm text-[#111111] placeholder:text-[#737373] resize-y"
              />
            </label>

            {error && (
              <p role="alert" className="text-xs font-medium text-[#991b1b] border border-[#991b1b] bg-[#fef2f2] px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-medium bg-[#111111] text-white hover:bg-[#262626] transition-colors cursor-pointer disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              {submitting ? 'Submitting Inquiry...' : 'Submit Project Brief'}
            </button>
          </form>

          {prepared && (
            <div className="border border-[#111111] bg-[#fafafa] p-4 space-y-3">
              <div className="font-mono text-[11px] font-semibold text-[#111111]">
                {submittedId ? `INQUIRY RECEIVED · REF ${submittedId.slice(-6).toUpperCase()}` : 'EMAIL DRAFT READY'}
              </div>
              <p className="text-xs text-[#404040] leading-relaxed">
                {submittedId
                  ? receiptSent
                    ? 'Your brief has been logged and a confirmation receipt has been sent to your email address. You can also send a direct copy via your email app below.'
                    : 'Your brief has been logged securely for follow-up. You can also send a direct copy via your email app below.'
                  : 'Open your default email app with the prefilled brief below, or copy the text to send from webmail.'}
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={mailtoHref}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#111111] text-white hover:bg-[#262626] transition-colors"
                >
                  <Mail className="w-3.5 h-3.5" />
                  Open Email Client
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy('draft', draftText)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium border border-[#111111] bg-white text-[#111111] hover:bg-[#f4f4f5] transition-colors cursor-pointer"
                >
                  {copiedKey === 'draft' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedKey === 'draft' ? 'Copied Draft' : 'Copy Draft'}
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Direct Contact Specs Rail */}
        <aside className="bg-[#fafafa] divide-y divide-[#111111] border-t lg:border-t-0 border-[#111111]">
          <div className="p-6 space-y-2">
            <div className="font-mono text-[10.5px] text-[#666666]">02. DIRECT EMAIL</div>
            <div className="flex items-center justify-between gap-2">
              <a
                href={`mailto:${PROFILE.email}`}
                className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-[#111111] hover:underline break-all"
              >
                <Mail className="w-3.5 h-3.5 shrink-0" />
                {PROFILE.email}
              </a>
              <button
                type="button"
                aria-label="Copy email address"
                onClick={() => handleCopy('email', PROFILE.email)}
                className="p-1.5 border border-[#d4d4d4] bg-white hover:border-[#111111] cursor-pointer shrink-0"
              >
                {copiedKey === 'email' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          <div className="p-6 space-y-2">
            <div className="font-mono text-[10.5px] text-[#666666]">03. AGENCY EMAIL</div>
            <a
              href={`mailto:${PROFILE.agencyEmail}`}
              className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-[#111111] hover:underline break-all"
            >
              <Mail className="w-3.5 h-3.5 shrink-0" />
              {PROFILE.agencyEmail}
            </a>
          </div>

          <div className="p-6 space-y-2">
            <div className="font-mono text-[10.5px] text-[#666666]">04. PHONE / WHATSAPP</div>
            <div className="flex items-center justify-between gap-2">
              <a
                href={`tel:${PROFILE.phone.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-[#111111] hover:underline tabular"
              >
                <Phone className="w-3.5 h-3.5 shrink-0" />
                {PROFILE.phone}
              </a>
              <button
                type="button"
                aria-label="Copy phone number"
                onClick={() => handleCopy('phone', PROFILE.phone)}
                className="p-1.5 border border-[#d4d4d4] bg-white hover:border-[#111111] cursor-pointer shrink-0"
              >
                {copiedKey === 'phone' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          <div className="p-6 space-y-2">
            <div className="font-mono text-[10.5px] text-[#666666]">05. LOCATION</div>
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[#111111]">
              <MapPin className="w-3.5 h-3.5 shrink-0 text-[#525252]" />
              {PROFILE.location}
            </div>
            <p className="text-xs text-[#525252]">Working remotely with clients across India, the US, the UK, and the UAE.</p>
          </div>

          <div className="p-6 space-y-2">
            <div className="font-mono text-[10.5px] text-[#666666]">06. PROFESSIONAL PROFILE</div>
            <a
              href={PROFILE.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#111111] hover:underline"
            >
              {PROFILE.linkedinLabel}
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </aside>
      </div>
    </div>
  );
}

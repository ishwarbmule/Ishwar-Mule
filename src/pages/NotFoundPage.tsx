import { ArrowLeft } from 'lucide-react';

interface NotFoundPageProps {
  path: string;
  onNavigate: (path: string) => void;
}

export function NotFoundPage({ path, onNavigate }: NotFoundPageProps) {
  return (
    <section className="dwg-frame bg-white p-10 md:p-14 text-center space-y-5 dwg-reveal">
      <div className="font-mono text-xs text-[#666666]">ERR 404 · ROUTE NOT FOUND</div>
      <h1 className="text-3xl font-semibold tracking-tight text-[#111111]">
        Sheet not found
      </h1>
      <p className="text-sm text-[#525252] max-w-md mx-auto">
        The requested path <span className="font-mono text-[#111111]">{path}</span> does not match an active page on this site.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#111111] text-white hover:bg-[#262626] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Home
        </a>
        <a
          href="/portfolio"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/portfolio');
          }}
          className="px-4 py-2 text-xs font-medium border border-[#111111] text-[#111111] hover:bg-[#fafafa] transition-colors"
        >
          View Portfolio
        </a>
        <a
          href="/case-studies"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/case-studies');
          }}
          className="px-4 py-2 text-xs font-medium border border-[#111111] text-[#111111] hover:bg-[#fafafa] transition-colors"
        >
          Case Studies
        </a>
      </div>
    </section>
  );
}

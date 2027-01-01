export type RouteMatch =
  | { page: 'home' }
  | { page: 'portfolio' }
  | { page: 'case-studies' }
  | { page: 'case-study-detail'; slug: string }
  | { page: 'blog' }
  | { page: 'blog-detail'; slug: string }
  | { page: 'contact' }
  | { page: 'privacy' }
  | { page: 'terms' }
  | { page: 'admin' }
  | { page: 'brandkit' }
  | { page: 'not-found'; path: string };

/**
 * Pure pathname parser for client-side multi-page routing.
 * Keeps trailing slashes and query strings normalized.
 */
export function parseRoute(pathname: string): RouteMatch {
  const clean = pathname.split('?')[0].split('#')[0].replace(/\/+$/, '') || '/';

  if (clean === '/') return { page: 'home' };
  if (clean === '/portfolio') return { page: 'portfolio' };
  if (clean === '/case-studies') return { page: 'case-studies' };
  if (clean.startsWith('/case-studies/')) {
    const slug = clean.slice('/case-studies/'.length).trim();
    if (slug && !slug.includes('/')) {
      return { page: 'case-study-detail', slug: decodeURIComponent(slug) };
    }
  }
  if (clean === '/blog' || clean === '/newsroom' || clean === '/blogs') {
    return { page: 'blog' };
  }
  if (clean.startsWith('/blog/')) {
    const slug = clean.slice('/blog/'.length).trim();
    if (slug && !slug.includes('/')) {
      return { page: 'blog-detail', slug: decodeURIComponent(slug) };
    }
  }
  if (clean === '/contact' || clean === '/contact-us') {
    return { page: 'contact' };
  }
  if (clean === '/privacy-policy' || clean === '/privacy') {
    return { page: 'privacy' };
  }
  if (clean === '/terms' || clean === '/terms-and-conditions') {
    return { page: 'terms' };
  }
  if (clean === '/console-im-ops') {
    return { page: 'admin' };
  }
  if (clean === '/brandkit' || clean === '/brand-kit') {
    return { page: 'brandkit' };
  }

  return { page: 'not-found', path: clean };
}

export function getActiveNavSection(route: RouteMatch): 'home' | 'portfolio' | 'case-studies' | 'blog' | 'contact' | null {
  switch (route.page) {
    case 'home':
      return 'home';
    case 'portfolio':
      return 'portfolio';
    case 'case-studies':
    case 'case-study-detail':
      return 'case-studies';
    case 'blog':
    case 'blog-detail':
      return 'blog';
    case 'contact':
      return 'contact';
    default:
      return null;
  }
}

export function buildDocumentTitle(baseName: string, route: RouteMatch, detailTitle?: string): string {
  switch (route.page) {
    case 'home':
      return `${baseName} | Full-Stack Digital Marketing Lead | AI-Augmented Software & Web Developer`;
    case 'portfolio':
      return `Portfolio | ${baseName}`;
    case 'case-studies':
      return `Case Studies | ${baseName}`;
    case 'case-study-detail':
      return detailTitle ? `${detailTitle} | Case Study | ${baseName}` : `Case Study | ${baseName}`;
    case 'blog':
      return `Blog & Newsroom | ${baseName}`;
    case 'blog-detail':
      return detailTitle ? `${detailTitle} | Blog | ${baseName}` : `Blog | ${baseName}`;
    case 'contact':
      return `Contact Us | ${baseName}`;
    case 'privacy':
      return `Privacy Policy | ${baseName}`;
    case 'terms':
      return `Terms & Conditions | ${baseName}`;
    case 'admin':
      return 'Operations Console';
    case 'brandkit':
      return `Brand Kit & UI Guidelines | ${baseName}`;
    case 'not-found':
      return `Page Not Found | ${baseName}`;
  }
}

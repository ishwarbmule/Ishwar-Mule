import {
  type ExperienceEntry,
  type ExperienceTrack,
  type ProjectCategory,
  type WebBuildItem,
} from './resume-data';

export function filterWebBuilds(
  items: WebBuildItem[],
  category: ProjectCategory,
  query = '',
): WebBuildItem[] {
  const normalized = query.trim().toLowerCase();
  return items.filter((item) => {
    const matchesCategory = category === 'all' || item.category === category;
    if (!matchesCategory) {
      return false;
    }
    if (!normalized) {
      return true;
    }
    const haystack = [
      item.title,
      item.categoryLabel,
      item.scope,
      item.description,
      item.stackOrNotes,
      item.url,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalized);
  });
}

export function filterExperience(
  entries: ExperienceEntry[],
  track: ExperienceTrack,
  query = '',
): ExperienceEntry[] {
  const normalized = query.trim().toLowerCase();
  return entries.filter((entry) => {
    const matchesTrack = track === 'all' || entry.track === track;
    if (!matchesTrack) {
      return false;
    }
    if (!normalized) {
      return true;
    }
    const haystack = [
      entry.role,
      entry.company,
      entry.locationAndType,
      entry.period,
      ...entry.highlights,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalized);
  });
}

export function computeTenureMonths(entry: Pick<ExperienceEntry, 'startYear' | 'startMonth' | 'endYear' | 'endMonth'>): number {
  const total = (entry.endYear - entry.startYear) * 12 + (entry.endMonth - entry.startMonth) + 1;
  return total > 0 ? total : 0;
}

export function formatTenure(months: number): string {
  if (months <= 0) {
    return '0 mo';
  }
  const years = Math.floor(months / 12);
  const rem = months % 12;
  if (years === 0) {
    return `${rem} mo`;
  }
  if (rem === 0) {
    return `${years} yr`;
  }
  return `${years} yr ${rem} mo`;
}

export function computeCategoryCounts(items: WebBuildItem[]): Record<ProjectCategory, number> {
  const counts: Record<ProjectCategory, number> = {
    all: items.length,
    'erp-saas': 0,
    'commerce-brand': 0,
    institutional: 0,
  };
  for (const item of items) {
    counts[item.category] += 1;
  }
  return counts;
}

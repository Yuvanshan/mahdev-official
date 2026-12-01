import React, { useEffect, useMemo, useState } from 'react';
import { useFirestoreDataContext } from '../../context/FirestoreDataContext';
import {
  firestoreStatisticsService,
  FirestoreStatistic,
  StatisticDivisionId,
} from '../../services/firestore/statistics';
import { isSameDivision } from '../../services/firestore/divisions';
import { FirestorePortfolio } from '../../types/firestore';

interface DivisionStatisticsSectionProps {
  divisionId: StatisticDivisionId;
  className?: string;
}

function isPublicProject(project: FirestorePortfolio): boolean {
  const record = project as FirestorePortfolio & { isActive?: boolean; isDeleted?: boolean };
  return record.isDeleted !== true &&
    record.isActive !== false &&
    record.isPublished !== false &&
    record.status !== 'draft' &&
    record.status !== 'archived';
}

function wholeYearsSince(startDate: string | undefined, now = new Date()): number | null {
  if (!startDate || !/^\d{4}-\d{2}-\d{2}$/.test(startDate)) return null;
  const [year, month, day] = startDate.split('-').map(Number);
  const start = new Date(Date.UTC(year, month - 1, day));
  if (
    start.getUTCFullYear() !== year ||
    start.getUTCMonth() !== month - 1 ||
    start.getUTCDate() !== day ||
    start.getTime() > now.getTime()
  ) return null;

  let years = now.getUTCFullYear() - year;
  const anniversaryPassed = now.getUTCMonth() > month - 1 ||
    (now.getUTCMonth() === month - 1 && now.getUTCDate() >= day);
  if (!anniversaryPassed) years -= 1;
  return years;
}

function metricValue(
  statistic: FirestoreStatistic,
  divisionId: StatisticDivisionId,
  portfolio: FirestorePortfolio[]
): string | null {
  if (statistic.calculationMode === 'yearsSince') {
    const years = wholeYearsSince(statistic.startDate);
    return years === null ? null : String(years);
  }
  if (statistic.calculationMode === 'publishedProjects') {
    const count = portfolio.filter((project) =>
      isPublicProject(project) &&
      (
        divisionId === 'mahdev' ||
        isSameDivision(project.divisionId || project.division, divisionId)
      )
    ).length;
    return String(count);
  }
  const value = statistic.value?.trim();
  return value || null;
}

export const DivisionStatisticsSection: React.FC<DivisionStatisticsSectionProps> = ({ divisionId, className = '' }) => {
  const { portfolio } = useFirestoreDataContext();
  const [statistics, setStatistics] = useState<FirestoreStatistic[]>([]);
  const [loadError, setLoadError] = useState<Error | null>(null);

  useEffect(() => firestoreStatisticsService.subscribeStatistics(
    (items) => {
      setStatistics(items);
      setLoadError(null);
    },
    (error) => {
      setLoadError(error);
      console.error('[DivisionStatisticsSection] Could not load statistics:', error);
    }
  ), []);

  const items = useMemo(() => statistics
    .filter((statistic) =>
      statistic.divisionId === divisionId &&
      statistic.isActive === true &&
      statistic.isPublished === true
    )
    .map((statistic) => ({
      ...statistic,
      displayValue: metricValue(statistic, divisionId, portfolio),
    }))
    .filter((statistic): statistic is typeof statistic & { displayValue: string } => statistic.displayValue !== null)
    .sort((a, b) => (a.order || 0) - (b.order || 0)), [divisionId, portfolio, statistics]);

  if (loadError || items.length === 0) return null;

  return (
    <section
      className={`mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 ${className}`.trim()}
      aria-label={`${divisionId === 'mahdev' ? 'Mahdev' : divisionId} statistics`}
    >
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((statistic) => (
          <article
            key={statistic.id}
            className="rounded-2xl border border-slate-200 bg-white p-4 text-center shadow-sm sm:p-6"
          >
            <p className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {statistic.prefix}{statistic.displayValue}{statistic.suffix}
            </p>
            <h2 className="mt-2 text-xs font-semibold uppercase tracking-wide text-slate-600 sm:text-sm">
              {statistic.label}
            </h2>
            {statistic.subtext && (
              <p className="mt-2 text-xs leading-5 text-slate-500">{statistic.subtext}</p>
            )}
          </article>
        ))}
      </div>
    </section>
  );
};

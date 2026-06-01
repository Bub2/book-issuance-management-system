import { AlertTriangle } from 'lucide-react';

interface SkeletonProps {
  className?: string;
  count?: number;
}

export function Skeleton({ className = '', count = 1 }: SkeletonProps) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={`animate-pulse rounded-xl bg-slate-200 dark:bg-slate-700 ${className}`} />
      ))}
    </>
  );
}

export function CardSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 animate-pulse">
          <div className="w-10 h-10 rounded-lg bg-slate-200 dark:bg-slate-700 mb-3" />
          <div className="h-7 w-16 rounded bg-slate-200 dark:bg-slate-700 mb-2" />
          <div className="h-4 w-28 rounded bg-slate-200 dark:bg-slate-700" />
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 overflow-hidden">
      <div className="animate-pulse">
        <div className="h-12 bg-slate-50 dark:bg-slate-750 border-b border-slate-200 dark:border-slate-700" />
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex gap-4 px-4 py-4 border-b border-slate-100 dark:border-slate-700 last:border-0">
            <div className="h-4 rounded bg-slate-200 dark:bg-slate-700" style={{ width: '40%' }} />
            <div className="h-4 rounded bg-slate-200 dark:bg-slate-700" style={{ width: '25%' }} />
            <div className="h-4 rounded bg-slate-200 dark:bg-slate-700" style={{ width: '20%' }} />
            <div className="h-4 rounded bg-slate-200 dark:bg-slate-700" style={{ width: '15%' }} />
          </div>
        ))}
      </div>
    </div>
  );
}

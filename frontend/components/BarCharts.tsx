export interface HorizontalBarRow {
  label: string;
  baseValue: number;
  highlightValue: number;
  displayTotal: string;
}

interface HorizontalBarCardProps {
  title: string;
  legendLeft: string;
  legendRight: string;
  rows: HorizontalBarRow[];
}

export function HorizontalBarCard({
  title,
  legendLeft,
  legendRight,
  rows,
}: HorizontalBarCardProps) {
  const maxTotal = Math.max(
    1,
    ...rows.map((r) => r.baseValue + r.highlightValue)
  );

  return (
    <div className="rounded-xl border border-[#222936] bg-[#141922] p-5">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-white">{title}</h3>
        <div className="flex items-center gap-4 text-xs text-[#9ca3af]">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-3.5 rounded-sm bg-[#164682]" />
            {legendLeft}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-3.5 rounded-sm bg-[#0d90ff]" />
            {legendRight}
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-3.5">
        {rows.map((row) => {
          const basePct = (row.baseValue / maxTotal) * 78;
          const highPct = (row.highlightValue / maxTotal) * 78;
          return (
            <div key={row.label} className="grid grid-cols-12 items-center gap-3 text-xs">
              <span className="col-span-4 truncate text-right text-[#9ca3af] sm:col-span-3">
                {row.label}
              </span>
              <div className="col-span-8 flex items-center gap-2 sm:col-span-9">
                <div className="flex h-5 flex-1 items-center gap-1">
                  {basePct > 0 && (
                    <div
                      className="h-full rounded-full bg-[#164682]"
                      style={{ width: `${Math.max(3, basePct)}%` }}
                    />
                  )}
                  {highPct > 0 && (
                    <div
                      className="h-full rounded-full bg-[#0d90ff]"
                      style={{ width: `${Math.max(3, highPct)}%` }}
                    />
                  )}
                  <span className="ml-1.5 font-medium text-[#e5e7eb]">
                    {row.displayTotal}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface SummaryComparisonCardProps {
  title: string;
  subtitle: string;
  leftLabel: string;
  leftValue: string;
  leftPercent: number;
  rightLabel: string;
  rightValue: string;
  rightBadge: string;
  rightPercent: number;
}

export function SummaryComparisonCard({
  title,
  subtitle,
  leftLabel,
  leftValue,
  leftPercent,
  rightLabel,
  rightValue,
  rightBadge,
  rightPercent,
}: SummaryComparisonCardProps) {
  return (
    <div className="flex flex-col justify-between rounded-xl border border-[#222936] bg-[#141922] p-5">
      <div>
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-white">{title}</h3>
          <div className="flex items-center gap-3 text-[11px] text-[#9ca3af]">
            <span className="flex items-center gap-1">
              <span className="h-2 w-3 rounded-sm bg-[#164682]" />
              {leftLabel}
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2 w-3 rounded-sm bg-[#0d90ff]" />
              {rightLabel}
            </span>
          </div>
        </div>
        <p className="mt-1.5 text-xs text-[#9ca3af]">{subtitle}</p>
      </div>

      <div className="mt-6 flex h-44 items-end justify-center gap-6 border-b border-[#222936] px-4 pb-1">
        <div className="flex w-28 flex-col items-center gap-2">
          <span className="rounded bg-[#1f2735] px-2 py-0.5 text-xs font-semibold text-[#e5e7eb]">
            {leftValue}
          </span>
          <div
            className="w-full rounded-t-md bg-[#164682]"
            style={{ height: `${Math.max(20, leftPercent)}%` }}
          />
        </div>

        <div className="flex w-28 flex-col items-center gap-2">
          <span className="rounded-full bg-[#10b981] px-2.5 py-0.5 text-xs font-bold text-[#052e16]">
            {rightBadge}
          </span>
          <div
            className="w-full rounded-t-md bg-[#0d90ff]"
            style={{ height: `${Math.max(28, rightPercent)}%` }}
          />
          <span className="sr-only">{rightValue}</span>
        </div>
      </div>
    </div>
  );
}

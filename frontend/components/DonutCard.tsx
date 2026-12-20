interface DonutCardProps {
  percent: number;
  countLabel: string;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  color?: "amber" | "emerald" | "orange" | "blue";
}

const RING_COLORS = {
  amber: "#f5c451",
  emerald: "#22c55e",
  orange: "#f97316",
  blue: "#0d90ff",
};

export function DonutCard({
  percent,
  countLabel,
  title,
  description,
  actionLabel,
  onAction,
  color = "amber",
}: DonutCardProps) {
  const clamped = Math.max(0, Math.min(100, percent));
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  return (
    <div className="flex items-center gap-5 rounded-xl border border-[#222936] bg-[#141922] p-5">
      <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
        <svg className="h-24 w-24 -rotate-90" viewBox="0 0 96 96">
          <circle
            cx="48"
            cy="48"
            r={radius}
            fill="transparent"
            stroke="#262e3d"
            strokeWidth="10"
          />
          <circle
            cx="48"
            cy="48"
            r={radius}
            fill="transparent"
            stroke={RING_COLORS[color]}
            strokeWidth="10"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute flex flex-col items-center text-center">
          <span className="text-base font-bold text-white">{clamped}%</span>
          <span className="text-[11px] text-[#9ca3af]">{countLabel}</span>
        </div>
      </div>

      <div className="flex flex-1 flex-col items-start gap-1.5">
        <h3 className="text-sm font-semibold text-white">{title}</h3>
        <p className="text-xs leading-relaxed text-[#9ca3af]">{description}</p>
        {actionLabel && (
          <button
            type="button"
            onClick={onAction}
            className="mt-1 rounded-md bg-[#162840] px-3 py-1.5 text-xs font-medium text-[#38bdf8] ring-1 ring-[#0d90ff]/30 hover:bg-[#1c3554]"
          >
            {actionLabel}
          </button>
        )}
      </div>
    </div>
  );
}

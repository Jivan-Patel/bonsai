import React from "react";

export function ProjectStatusChart({ stats = {} }: { stats: Record<string, number> }) {
  const categories = [
    { key: "pending", label: "Pending", color: "#6d28d9", bg: "bg-[#6d28d9]" },
    { key: "in-progress", label: "In Progress", color: "#38bdf8", bg: "bg-[#38bdf8]" },
    { key: "completed", label: "Completed", color: "#22a524", bg: "bg-[#22a524]" },
    { key: "cancelled", label: "Cancelled", color: "#a1a1aa", bg: "bg-neutral-400" }
  ];

  const total = Object.values(stats).reduce((sum, val) => sum + (Number(val) || 0), 0);

  return (
    <div className="flex flex-col h-full justify-between">
      <div>
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-medium text-neutral-500">Status Breakdown</span>
          <span className="text-sm font-bold text-neutral-900 tabular-nums">{total} Total</span>
        </div>

        <div className="h-2.5 w-full bg-neutral-100 rounded-full overflow-hidden flex mb-5">
          {total > 0 ? (
            categories.map((cat) => {
              const val = Number(stats[cat.key]) || 0;
              const pct = (val / total) * 100;
              if (pct === 0) return null;
              return (
                <div
                  key={cat.key}
                  style={{ width: `${pct}%`, backgroundColor: cat.color }}
                  title={`${cat.label}: ${val} (${pct.toFixed(0)}%)`}
                  className="transition-all duration-500 first:rounded-l-full last:rounded-r-full"
                />
              );
            })
          ) : (
            <div className="w-full bg-neutral-100" />
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {categories.map((cat) => {
          const val = Number(stats[cat.key]) || 0;
          const pct = total > 0 ? ((val / total) * 100).toFixed(0) : 0;
          return (
            <div
              key={cat.key}
              className="p-2.5 rounded-lg bg-neutral-50/70 border border-neutral-200/60 flex items-center justify-between"
            >
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${cat.bg}`} />
                <span className="text-xs font-medium text-neutral-600">{cat.label}</span>
              </div>
              <div className="flex items-baseline gap-1 tabular-nums">
                <span className="text-xs font-bold text-neutral-900">{val}</span>
                <span className="text-[10px] text-neutral-400">({pct}%)</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function TaskProgressChart({ stats = {} }: { stats: Record<string, number> }) {
  const categories = [
    { key: "completed", label: "Completed", color: "#22a524", bg: "bg-[#22a524]" },
    { key: "in-progress", label: "In Progress", color: "#38bdf8", bg: "bg-[#38bdf8]" },
    { key: "pending", label: "To Do", color: "#6d28d9", bg: "bg-[#6d28d9]" }
  ];

  const total = Object.values(stats).reduce((sum, val) => sum + (Number(val) || 0), 0);
  const completed = Number(stats.completed) || 0;
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div className="flex flex-col h-full justify-between">
      <div>
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-medium text-neutral-500">Completion Rate</span>
          <span className="text-sm font-bold text-[#22a524] tabular-nums">
            {completionRate}% Done
          </span>
        </div>

        <div className="h-2.5 w-full bg-neutral-100 rounded-full overflow-hidden flex mb-5">
          {total > 0 ? (
            categories.map((cat) => {
              const val = Number(stats[cat.key]) || 0;
              const pct = (val / total) * 100;
              if (pct === 0) return null;
              return (
                <div
                  key={cat.key}
                  style={{ width: `${pct}%`, backgroundColor: cat.color }}
                  title={`${cat.label}: ${val} (${pct.toFixed(0)}%)`}
                  className="transition-all duration-500 first:rounded-l-full last:rounded-r-full"
                />
              );
            })
          ) : (
            <div className="w-full bg-neutral-100" />
          )}
        </div>
      </div>

      <div className="space-y-2.5">
        {categories.map((cat) => {
          const val = Number(stats[cat.key]) || 0;
          const pct = total > 0 ? Math.round((val / total) * 100) : 0;
          return (
            <div key={cat.key} className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${cat.bg}`} />
                <span className="font-medium text-neutral-600">{cat.label}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="font-bold text-neutral-900 tabular-nums">{val}</span>
                <div className="w-16 bg-neutral-100 h-1.5 rounded-full overflow-hidden">
                  <div
                    style={{ width: `${pct}%`, backgroundColor: cat.color }}
                    className="h-full rounded-full"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function RevenueChart({
  totalRevenue = 0,
  pendingAmount = 0
}: {
  totalRevenue: number;
  pendingAmount: number;
}) {
  const grandTotal = totalRevenue + pendingAmount;
  const collectedPct = grandTotal > 0 ? Math.round((totalRevenue / grandTotal) * 100) : 100;

  return (
    <div className="flex flex-col h-full justify-between">
      <div>
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-medium text-neutral-500">Cash Flow Health</span>
          <span className="text-xs font-semibold text-[#22a524] tabular-nums">
            {collectedPct}% Realized
          </span>
        </div>

        <div className="h-2.5 w-full bg-neutral-100 rounded-full overflow-hidden flex mb-5">
          <div
            style={{ width: `${collectedPct}%` }}
            className="bg-[#22a524] transition-all duration-500 rounded-l-full"
            title={`Realized: $${totalRevenue.toLocaleString()}`}
          />
          <div
            style={{ width: `${100 - collectedPct}%` }}
            className="bg-[#fb923c] transition-all duration-500 rounded-r-full"
            title={`Pending: $${pendingAmount.toLocaleString()}`}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="p-3 rounded-lg bg-[#eefaf0]/70 border border-[#22a524]/15">
          <span className="text-[11px] font-medium text-[#1b8e1d] block">Collected</span>
          <span className="text-base font-bold text-neutral-950 mt-0.5 block tabular-nums">
            ${totalRevenue.toLocaleString()}
          </span>
        </div>
        <div className="p-3 rounded-lg bg-[#fff1e6]/80 border border-orange-200/60">
          <span className="text-[11px] font-medium text-orange-700 block">Awaiting</span>
          <span className="text-base font-bold text-neutral-950 mt-0.5 block tabular-nums">
            ${pendingAmount.toLocaleString()}
          </span>
        </div>
      </div>
    </div>
  );
}

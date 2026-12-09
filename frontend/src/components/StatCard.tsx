import React from "react";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  iconColor?: "indigo" | "emerald" | "amber" | "sky" | "violet";
  trend?: string;
  trendType?: "positive" | "neutral" | "negative";
}

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  iconColor = "emerald",
  trend,
  trendType = "neutral"
}: StatCardProps) {
  const colorStyles = {
    indigo: "bg-[#eefaf0] text-[#22a524]",
    emerald: "bg-[#eefaf0] text-[#22a524]",
    amber: "bg-[#fff1e6] text-[#ea580c]",
    sky: "bg-[#eaf6fd] text-[#0284c7]",
    violet: "bg-[#f3effd] text-[#6d28d9]"
  };

  return (
    <div className="bg-white p-5 rounded-xl border border-neutral-200/80 shadow-[0_1px_2px_rgba(0,0,0,0.02)] hover:border-neutral-300/80 transition-all">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-medium text-neutral-500">{title}</span>
        <div
          className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
            colorStyles[iconColor] || colorStyles.emerald
          }`}
        >
          <Icon className="w-4 h-4" />
        </div>
      </div>

      <div className="text-2xl font-bold text-neutral-950 tracking-tight tabular-nums">
        {value}
      </div>

      {(subtitle || trend) && (
        <div className="flex items-center gap-2 mt-2 text-xs">
          {trend && (
            <span
              className={`font-medium ${
                trendType === "positive"
                  ? "text-[#22a524]"
                  : trendType === "negative"
                  ? "text-[#e05a47]"
                  : "text-neutral-500"
              }`}
            >
              {trend}
            </span>
          )}
          {subtitle && <span className="text-neutral-400">{subtitle}</span>}
        </div>
      )}
    </div>
  );
}

export default StatCard;

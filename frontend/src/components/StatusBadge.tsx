import React from "react";

interface StatusBadgeProps {
  status?: string;
  type?: "status" | "priority";
}

export function StatusBadge({ status }: StatusBadgeProps) {
  if (!status) return null;

  const s = String(status).toLowerCase();

  const styles: Record<string, { bg: string; dot: string; text: string; label?: string }> = {
    pending: { bg: "bg-[#f3effd]", dot: "bg-[#6d28d9]", text: "text-neutral-800", label: "To Do" },
    "in-progress": {
      bg: "bg-[#eaf6fd]",
      dot: "bg-[#38bdf8]",
      text: "text-neutral-800",
      label: "In Progress"
    },
    completed: { bg: "bg-[#eefaf0]", dot: "bg-[#22a524]", text: "text-[#1b8e1d]" },
    cancelled: { bg: "bg-neutral-100", dot: "bg-neutral-400", text: "text-neutral-600" },

    submitted: { bg: "bg-[#eaf6fd]", dot: "bg-[#38bdf8]", text: "text-neutral-800" },
    approved: { bg: "bg-[#eefaf0]", dot: "bg-[#22a524]", text: "text-[#1b8e1d]" },
    rejected: { bg: "bg-[#fef2f2]", dot: "bg-[#ef4444]", text: "text-rose-700" },

    paid: { bg: "bg-[#eefaf0]", dot: "bg-[#22a524]", text: "text-[#1b8e1d]" },
    failed: { bg: "bg-[#fef2f2]", dot: "bg-[#ef4444]", text: "text-rose-700" },
    refunded: { bg: "bg-[#f3effd]", dot: "bg-[#6d28d9]", text: "text-neutral-800" },

    low: { bg: "bg-neutral-100", dot: "bg-neutral-400", text: "text-neutral-600" },
    medium: { bg: "bg-[#fff1e6]", dot: "bg-[#fb923c]", text: "text-neutral-800" },
    high: { bg: "bg-[#fef2f2]", dot: "bg-[#ef4444]", text: "text-rose-700" }
  };

  const entry = styles[s] || {
    bg: "bg-neutral-100",
    dot: "bg-neutral-400",
    text: "text-neutral-700"
  };

  const label = entry.label || s.charAt(0).toUpperCase() + s.slice(1);

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-semibold ${entry.bg} ${entry.text}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${entry.dot}`} />
      {label}
    </span>
  );
}

export default StatusBadge;

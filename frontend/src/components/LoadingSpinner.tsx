import React from "react";

export function LoadingSpinner({ text = "Loading data..." }: { text?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="relative w-9 h-9">
        <div className="w-9 h-9 rounded-full border-2 border-[#eefaf0]" />
        <div className="absolute inset-0 w-9 h-9 rounded-full border-2 border-transparent border-t-[#22a524] animate-spin" />
      </div>
      {text && <p className="mt-3.5 text-xs text-neutral-500 font-medium">{text}</p>}
    </div>
  );
}

export function TableSkeleton({ rows = 5, cols = 4 }: { rows?: number; cols?: number }) {
  return (
    <div className="w-full animate-pulse divide-y divide-neutral-100">
      {Array.from({ length: rows }).map((_, rIdx) => (
        <div key={rIdx} className="flex items-center gap-4 py-4 px-6">
          {Array.from({ length: cols }).map((_, cIdx) => (
            <div
              key={cIdx}
              className="h-3.5 bg-neutral-100 rounded"
              style={{ width: `${Math.max(30, 90 - cIdx * 15)}%` }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

export default LoadingSpinner;

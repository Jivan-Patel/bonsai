import React, { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, Plus } from "lucide-react";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  backHref?: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
  children?: ReactNode;
}

export function PageHeader({
  title,
  subtitle,
  backHref,
  actionLabel,
  actionHref,
  onAction,
  children
}: PageHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-neutral-200/80">
      <div>
        {backHref && (
          <Link
            href={backHref}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-[#22a524] mb-2 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back
          </Link>
        )}
        <h1 className="text-[22px] font-bold text-neutral-950 tracking-tight">{title}</h1>
        {subtitle && <p className="text-[13px] text-neutral-500 mt-1">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-2.5">
        {children}
        {actionLabel && actionHref && (
          <Link
            href={actionHref}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#22a524] hover:bg-[#1b8e1d] text-white text-[13px] font-semibold shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            {actionLabel}
          </Link>
        )}
        {actionLabel && onAction && !actionHref && (
          <button
            onClick={onAction}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#22a524] hover:bg-[#1b8e1d] text-white text-[13px] font-semibold shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            {actionLabel}
          </button>
        )}
      </div>
    </div>
  );
}

export default PageHeader;

"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutGrid,
  Users,
  Folder,
  CheckSquare,
  PackageCheck,
  CreditCard,
  Settings,
  ChevronRight,
  ChevronLeft,
  UserPlus,
  Sparkles
} from "lucide-react";
import { BRAND } from "@/lib/brand";

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

const PRIMARY_ITEMS = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutGrid },
  { name: "Clients", href: "/clients", icon: Users },
  { name: "Projects", href: "/projects", icon: Folder },
  { name: "Tasks", href: "/tasks", icon: CheckSquare }
];

const TOOL_ITEMS = [
  { name: "Deliverables", href: "/deliverables", icon: PackageCheck }
];

const FINANCE_ITEMS = [
  { name: "Payments", href: "/payments", icon: CreditCard },
  { name: "Settings", href: "/settings", icon: Settings }
];

export function Sidebar({
  mobileOpen,
  onCloseMobile,
  collapsed,
  onToggleCollapse
}: SidebarProps) {
  const pathname = usePathname();

  const isCurrent = (href: string) => {
    if (href === "/dashboard") return pathname === "/dashboard" || pathname === "/";
    return pathname.startsWith(href);
  };

  const renderGroup = (
    items: { name: string; href: string; icon: React.ComponentType<{ className?: string }> }[],
    sectionLabel?: string
  ) => (
    <div className={sectionLabel ? "pt-5" : ""}>
      {sectionLabel && !collapsed && (
        <div className="px-3 pb-1.5 text-[11px] font-medium text-neutral-400">
          {sectionLabel}
        </div>
      )}
      {sectionLabel && collapsed && (
        <div className="my-2 mx-3 border-t border-neutral-200/70" />
      )}
      <div className="space-y-0.5">
        {items.map((item) => {
          const active = isCurrent(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={onCloseMobile}
              title={collapsed ? item.name : undefined}
              className={`group relative flex items-center ${
                collapsed ? "justify-center px-0 py-2" : "gap-3 px-3 py-2"
              } rounded-lg text-[13px] transition-colors ${
                active
                  ? "text-neutral-950 font-semibold bg-neutral-100/80"
                  : "text-neutral-600 font-medium hover:text-neutral-950 hover:bg-neutral-100/60"
              }`}
            >
              <div className="relative flex items-center justify-center shrink-0">
                <Icon
                  className={`w-[16px] h-[16px] transition-colors ${
                    active
                      ? "text-[#22a524]"
                      : "text-neutral-400 group-hover:text-neutral-600"
                  }`}
                />
                {active && (
                  <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-[#ef4444] ring-2 ring-[#fafafa]" />
                )}
              </div>
              {!collapsed && <span className="truncate">{item.name}</span>}
            </Link>
          );
        })}
      </div>
    </div>
  );

  return (
    <>
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-neutral-900/25 backdrop-blur-[1px] lg:hidden transition-opacity"
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 bg-[#fafafa] border-r border-neutral-200/80 flex flex-col transition-all duration-200 ease-in-out lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        } ${collapsed ? "w-16" : "w-56"}`}
      >
        {/* Brand Header */}
        <div className="h-14 flex items-center justify-between px-4">
          <Link href="/dashboard" className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-6 h-6 rounded-md bg-[#22a524] flex items-center justify-center text-white font-bold text-sm shrink-0 shadow-xs">
              b
            </div>
            {!collapsed && (
              <span className="text-[18px] font-bold text-neutral-900 tracking-tight leading-none lowercase">
                {BRAND.name}
              </span>
            )}
          </Link>

          <button
            onClick={onToggleCollapse}
            className="hidden lg:flex p-1 rounded-md text-neutral-400 hover:text-neutral-700 hover:bg-neutral-200/50 transition-colors"
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <ChevronRight className="w-3.5 h-3.5" />
            ) : (
              <ChevronLeft className="w-3.5 h-3.5" />
            )}
          </button>
        </div>

        {/* Navigation Groups */}
        <nav className="flex-1 px-2.5 py-2 overflow-y-auto">
          {renderGroup(PRIMARY_ITEMS)}
          {renderGroup(TOOL_ITEMS, "Tools")}
          {renderGroup(FINANCE_ITEMS, "Finances")}
        </nav>

        {/* Bottom Utility Links */}
        <div className="px-2.5 py-3 border-t border-neutral-200/60 space-y-1">
          <Link
            href="/clients/new"
            onClick={onCloseMobile}
            title={collapsed ? "Add Client" : undefined}
            className={`flex items-center ${
              collapsed ? "justify-center py-2" : "gap-2.5 px-3 py-1.5"
            } rounded-lg text-[12px] font-medium text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100/70 transition-colors`}
          >
            <UserPlus className="w-4 h-4 text-[#22a524] shrink-0" />
            {!collapsed && <span>Add Client</span>}
          </Link>

          <Link
            href="/settings"
            onClick={onCloseMobile}
            title={collapsed ? "Pro Workspace" : undefined}
            className={`flex items-center ${
              collapsed ? "justify-center py-2" : "gap-2.5 px-3 py-1.5"
            } rounded-lg text-[12px] font-medium text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100/70 transition-colors`}
          >
            <Sparkles className="w-4 h-4 text-[#22a524] shrink-0" />
            {!collapsed && <span>Pro Workspace</span>}
          </Link>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;

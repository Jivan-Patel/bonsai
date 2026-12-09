"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  Menu,
  Plus,
  Users,
  Folder,
  CheckSquare,
  PackageCheck,
  CreditCard,
  Bell,
  Search
} from "lucide-react";

interface NavbarProps {
  onToggleMobile: () => void;
}

export function Navbar({ onToggleMobile }: NavbarProps) {
  const [quickMenuOpen, setQuickMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (dropdownRef.current && !dropdownRef.current.contains(target)) {
        setQuickMenuOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(target)) {
        setNotificationsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-30 h-14 bg-white border-b border-neutral-200/70 px-4 sm:px-8 flex items-center justify-between">
      {/* Left: Mobile toggle + Minimalist Search */}
      <div className="flex items-center gap-3 flex-1 max-w-md">
        <button
          onClick={onToggleMobile}
          className="lg:hidden p-1.5 rounded-lg text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 transition-colors"
          aria-label="Toggle Navigation"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="relative hidden sm:flex items-center flex-1">
          <Search className="w-4 h-4 text-[#22a524] absolute left-2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search"
            className="w-full pl-8 pr-3 py-1.5 text-[13px] bg-transparent hover:bg-neutral-50 focus:bg-neutral-50 rounded-lg text-neutral-900 placeholder-neutral-400 focus:outline-none transition-colors"
          />
        </div>
      </div>

      {/* Right: Notifications + "+ New" Button + Brand Square Badge */}
      <div className="flex items-center gap-3 sm:gap-4">
        {/* Notifications Popover */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setNotificationsOpen(!notificationsOpen)}
            className="p-2 rounded-lg text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 transition-colors relative"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#22a524] ring-2 ring-white" />
          </button>

          {notificationsOpen && (
            <div className="absolute right-0 mt-2 w-72 bg-white border border-neutral-200 rounded-xl shadow-xl p-4 z-50 text-neutral-800">
              <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
                <span className="text-xs font-semibold text-neutral-900">Notifications</span>
                <span className="text-[10px] bg-[#eefaf0] text-[#1b8e1d] px-2 py-0.5 rounded-full font-semibold">
                  Live System
                </span>
              </div>
              <div className="py-3">
                <p className="text-xs font-semibold text-neutral-800">Workspace connected</p>
                <p className="text-neutral-500 text-[11px] mt-0.5">
                  MongoDB database and API backend are in sync.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* "+ New" Outline Button */}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setQuickMenuOpen(!quickMenuOpen)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white border border-neutral-200/90 hover:border-[#22a524]/40 hover:bg-[#eefaf0]/60 text-[13px] font-medium text-neutral-800 transition-colors shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
          >
            <Plus className="w-3.5 h-3.5 text-[#22a524]" />
            <span>New</span>
          </button>

          {quickMenuOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-white border border-neutral-200 rounded-xl shadow-xl p-1.5 z-50 text-neutral-700">
              <Link
                href="/clients/new"
                onClick={() => setQuickMenuOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium hover:bg-[#eefaf0] hover:text-[#1b8e1d] transition-colors"
              >
                <Users className="w-3.5 h-3.5 text-violet-600" />
                <span>New Client</span>
              </Link>
              <Link
                href="/projects/new"
                onClick={() => setQuickMenuOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium hover:bg-[#eefaf0] hover:text-[#1b8e1d] transition-colors"
              >
                <Folder className="w-3.5 h-3.5 text-sky-600" />
                <span>New Project</span>
              </Link>
              <Link
                href="/tasks/new"
                onClick={() => setQuickMenuOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium hover:bg-[#eefaf0] hover:text-[#1b8e1d] transition-colors"
              >
                <CheckSquare className="w-3.5 h-3.5 text-[#22a524]" />
                <span>New Task</span>
              </Link>
              <Link
                href="/deliverables/new"
                onClick={() => setQuickMenuOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium hover:bg-[#eefaf0] hover:text-[#1b8e1d] transition-colors"
              >
                <PackageCheck className="w-3.5 h-3.5 text-amber-600" />
                <span>New Deliverable</span>
              </Link>
              <div className="my-1 border-t border-neutral-100" />
              <Link
                href="/payments/new"
                onClick={() => setQuickMenuOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium hover:bg-[#eefaf0] hover:text-[#1b8e1d] transition-colors"
              >
                <CreditCard className="w-3.5 h-3.5 text-emerald-600" />
                <span>Record Payment</span>
              </Link>
            </div>
          )}
        </div>

        {/* Workspace Green Square Badge */}
        <Link
          href="/settings"
          title="Workspace Settings"
          className="w-8 h-8 rounded-lg bg-[#eefaf0] border border-[#22a524]/25 flex items-center justify-center text-[#22a524] font-bold text-sm hover:bg-[#22a524] hover:text-white transition-colors shrink-0"
        >
          b
        </Link>
      </div>
    </header>
  );
}

export default Navbar;

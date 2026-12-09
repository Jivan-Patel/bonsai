"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Briefcase,
  CheckSquare,
  DollarSign,
  Clock,
  Plus,
  RefreshCw,
  ExternalLink
} from "lucide-react";
import api from "@/lib/api";
import { DashboardStats, Project, Payment } from "@/types";
import { useToast } from "@/components/ToastContext";
import StatCard from "@/components/StatCard";
import StatusBadge from "@/components/StatusBadge";
import { ProjectStatusChart, TaskProgressChart, RevenueChart } from "@/components/Charts";
import LoadingSpinner from "@/components/LoadingSpinner";
import ErrorState from "@/components/ErrorState";
import EmptyState from "@/components/EmptyState";

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { addToast } = useToast();

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.dashboard.getStats();
      if (res.success && res.stats) {
        setStats(res.stats);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to load dashboard metrics";
      setError(msg);
      addToast(msg, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    api.dashboard
      .getStats()
      .then((res) => {
        if (cancelled) return;
        if (res.success && res.stats) setStats(res.stats);
        setError(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const msg = err instanceof Error ? err.message : "Failed to load dashboard metrics";
        setError(msg);
        addToast(msg, "error");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [addToast]);

  if (loading) {
    return <LoadingSpinner text="Fetching workspace analytics..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={fetchStats} />;
  }

  const s = stats || {
    totalClients: 0,
    totalProjects: 0,
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0,
    inProgressTasks: 0,
    totalRevenue: 0,
    pendingPayments: { amount: 0, count: 0 },
    projectStatusStats: { pending: 0, "in-progress": 0, completed: 0, cancelled: 0 },
    taskStatusStats: { pending: 0, "in-progress": 0, completed: 0 },
    recentProjects: [],
    recentPayments: []
  };

  const activeProjectsCount = s.projectStatusStats?.["in-progress"] || 0;
  const completedProjectsCount = s.projectStatusStats?.completed || 0;

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-neutral-200/80">
        <div>
          <h1 className="text-[22px] font-bold text-neutral-950 tracking-tight">Dashboard</h1>
          <p className="text-[13px] text-neutral-500 mt-1">
            Real-time activity across your clients, projects, tasks, and finances.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/payments/new"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white hover:bg-neutral-50 text-neutral-700 text-xs font-medium border border-neutral-200/90 transition-colors"
          >
            <DollarSign className="w-3.5 h-3.5 text-[#22a524]" />
            Record Payment
          </Link>
          <Link
            href="/tasks/new"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white hover:bg-neutral-50 text-neutral-700 text-xs font-medium border border-neutral-200/90 transition-colors"
          >
            <Plus className="w-3.5 h-3.5 text-[#22a524]" />
            New Task
          </Link>
          <Link
            href="/projects/new"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#22a524] hover:bg-[#1b8e1d] text-white text-xs font-semibold transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            New Project
          </Link>
          <button
            type="button"
            onClick={fetchStats}
            title="Refresh"
            className="p-1.5 rounded-md bg-white hover:bg-neutral-50 text-neutral-400 hover:text-neutral-700 border border-neutral-200/90 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Primary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Revenue"
          value={`$${(s.totalRevenue || 0).toLocaleString()}`}
          subtitle="From paid invoices"
          icon={DollarSign}
          iconColor="emerald"
          trend="Settled"
          trendType="positive"
        />
        <StatCard
          title="Pending Payments"
          value={`$${(s.pendingPayments?.amount || 0).toLocaleString()}`}
          subtitle={`${s.pendingPayments?.count || 0} awaiting`}
          icon={Clock}
          iconColor="amber"
          trend="Open"
          trendType="neutral"
        />
        <StatCard
          title="Projects"
          value={s.totalProjects || 0}
          subtitle={`${activeProjectsCount} active · ${completedProjectsCount} done`}
          icon={Briefcase}
          iconColor="sky"
          trend={`${s.totalClients || 0} Clients`}
          trendType="positive"
        />
        <StatCard
          title="Tasks Completed"
          value={`${s.completedTasks || 0} / ${s.totalTasks || 0}`}
          subtitle={`${s.pendingTasks || 0} to do · ${s.inProgressTasks || 0} active`}
          icon={CheckSquare}
          iconColor="violet"
          trend="Progress"
          trendType="positive"
        />
      </div>

      {/* Visual Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="bg-white p-5 rounded-xl border border-neutral-200/80 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-neutral-900">Project Status</h3>
              <p className="text-xs text-neutral-400">Pipeline distribution</p>
            </div>
            <Link
              href="/projects"
              className="text-xs font-semibold text-[#22a524] hover:text-[#1b8e1d] flex items-center gap-1"
            >
              View <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
          <div className="flex-1 min-h-[160px]">
            <ProjectStatusChart stats={s.projectStatusStats || {}} />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-neutral-200/80 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-neutral-900">Task Velocity</h3>
              <p className="text-xs text-neutral-400">Completion progress</p>
            </div>
            <Link
              href="/tasks"
              className="text-xs font-semibold text-[#22a524] hover:text-[#1b8e1d] flex items-center gap-1"
            >
              Board <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
          <div className="flex-1 min-h-[160px]">
            <TaskProgressChart stats={s.taskStatusStats || {}} />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-neutral-200/80 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-neutral-900">Revenue Flow</h3>
              <p className="text-xs text-neutral-400">Realized vs. awaiting</p>
            </div>
            <Link
              href="/payments"
              className="text-xs font-semibold text-[#22a524] hover:text-[#1b8e1d] flex items-center gap-1"
            >
              View <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
          <div className="flex-1 min-h-[160px]">
            <RevenueChart
              totalRevenue={s.totalRevenue || 0}
              pendingAmount={s.pendingPayments?.amount || 0}
            />
          </div>
        </div>
      </div>

      {/* Recent Projects & Recent Payments */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white p-5 rounded-xl border border-neutral-200/80 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-neutral-900">Recent Projects</h3>
              <p className="text-xs text-neutral-400">Active and upcoming client scopes</p>
            </div>
            <Link
              href="/projects"
              className="text-xs font-semibold text-[#22a524] hover:text-[#1b8e1d]"
            >
              View all
            </Link>
          </div>

          {!s.recentProjects || s.recentProjects.length === 0 ? (
            <EmptyState
              title="No projects yet"
              description="Create your first client project to get started."
              actionLabel="New Project"
              actionHref="/projects/new"
            />
          ) : (
            <div className="overflow-x-auto -mx-5 px-5">
              <table className="w-full text-left text-[13px]">
                <thead>
                  <tr className="border-b border-neutral-100 text-xs font-medium text-neutral-400">
                    <th className="pb-2.5 font-medium">Project</th>
                    <th className="pb-2.5 font-medium">Client</th>
                    <th className="pb-2.5 font-medium">Budget</th>
                    <th className="pb-2.5 text-right font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {s.recentProjects.map((p: Project) => {
                    const clientObj = typeof p.client === "object" ? p.client : null;
                    return (
                      <tr key={p._id} className="hover:bg-neutral-50/70 transition-colors">
                        <td className="py-3 pr-2">
                          <Link
                            href={`/projects/${p._id}`}
                            className="font-semibold text-neutral-900 hover:text-[#22a524] block truncate max-w-[160px]"
                          >
                            {p.title}
                          </Link>
                        </td>
                        <td className="py-3 px-2 text-xs text-neutral-500 truncate max-w-[120px]">
                          {clientObj?.name || "—"}
                        </td>
                        <td className="py-3 px-2 text-xs font-semibold text-neutral-900 tabular-nums">
                          ${Number(p.budget || 0).toLocaleString()}
                        </td>
                        <td className="py-3 pl-2 text-right">
                          <StatusBadge status={p.status} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="bg-white p-5 rounded-xl border border-neutral-200/80 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-neutral-900">Recent Payments</h3>
              <p className="text-xs text-neutral-400">Latest recorded invoices &amp; payments</p>
            </div>
            <Link
              href="/payments"
              className="text-xs font-semibold text-[#22a524] hover:text-[#1b8e1d]"
            >
              View all
            </Link>
          </div>

          {!s.recentPayments || s.recentPayments.length === 0 ? (
            <EmptyState
              title="No payments recorded"
              description="Record payments to monitor invoice collection."
              actionLabel="Record Payment"
              actionHref="/payments/new"
            />
          ) : (
            <div className="overflow-x-auto -mx-5 px-5">
              <table className="w-full text-left text-[13px]">
                <thead>
                  <tr className="border-b border-neutral-100 text-xs font-medium text-neutral-400">
                    <th className="pb-2.5 font-medium">Project / Client</th>
                    <th className="pb-2.5 font-medium">Method</th>
                    <th className="pb-2.5 font-medium">Amount</th>
                    <th className="pb-2.5 text-right font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {s.recentPayments.map((pay: Payment) => {
                    const projectObj = typeof pay.project === "object" ? pay.project : null;
                    const clientObj = typeof pay.client === "object" ? pay.client : null;
                    return (
                      <tr key={pay._id} className="hover:bg-neutral-50/70 transition-colors">
                        <td className="py-3 pr-2">
                          <p className="font-semibold text-neutral-900 text-xs truncate max-w-[160px]">
                            {projectObj?.title || "Project"}
                          </p>
                          <p className="text-[11px] text-neutral-400 truncate max-w-[160px]">
                            {clientObj?.name || "Client"}
                          </p>
                        </td>
                        <td className="py-3 px-2 text-xs text-neutral-500">
                          {pay.paymentMethod || "Bank"}
                        </td>
                        <td className="py-3 px-2 text-xs font-semibold text-neutral-900 tabular-nums">
                          ${Number(pay.amount || 0).toLocaleString()}
                        </td>
                        <td className="py-3 pl-2 text-right">
                          <StatusBadge status={pay.status} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

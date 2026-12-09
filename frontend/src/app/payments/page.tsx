"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CreditCard, Plus, Edit2, Trash2, Calendar, RefreshCw } from "lucide-react";
import api from "@/lib/api";
import { Payment, Project, Client } from "@/types";
import { useToast } from "@/components/ToastContext";
import SearchInput from "@/components/SearchInput";
import FilterDropdown from "@/components/FilterDropdown";
import StatusBadge from "@/components/StatusBadge";
import ConfirmationDialog from "@/components/ConfirmationDialog";
import LoadingSpinner from "@/components/LoadingSpinner";
import ErrorState from "@/components/ErrorState";
import EmptyState from "@/components/EmptyState";

const STATUS_TABS = [
  { label: "All Payments", value: "all" },
  { label: "Paid", value: "paid" },
  { label: "Pending", value: "pending" },
  { label: "Failed", value: "failed" },
  { label: "Refunded", value: "refunded" }
];

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [projectFilter, setProjectFilter] = useState("all");
  const [clientFilter, setClientFilter] = useState("all");

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [paymentToDelete, setPaymentToDelete] = useState<Payment | null>(null);
  const [deleting, setDeleting] = useState(false);

  const { addToast } = useToast();

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [paymentsData, projectsData, clientsData] = await Promise.all([
        api.payments.getAll(),
        api.projects.getAll().catch(() => []),
        api.clients.getAll().catch(() => [])
      ]);
      setPayments(paymentsData);
      setProjects(projectsData);
      setClients(clientsData);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to load payments";
      setError(msg);
      addToast(msg, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      api.payments.getAll(),
      api.projects.getAll().catch(() => []),
      api.clients.getAll().catch(() => [])
    ])
      .then(([paymentsData, projectsData, clientsData]) => {
        if (cancelled) return;
        setPayments(paymentsData);
        setProjects(projectsData);
        setClients(clientsData);
        setError(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const msg = err instanceof Error ? err.message : "Failed to load payments";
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

  const handleDeleteConfirm = async () => {
    if (!paymentToDelete) return;
    try {
      setDeleting(true);
      await api.payments.delete(paymentToDelete._id);
      addToast("Payment record deleted successfully", "success");
      setPayments((prev) => prev.filter((p) => p._id !== paymentToDelete._id));
      setDeleteModalOpen(false);
      setPaymentToDelete(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to delete payment";
      addToast(msg, "error");
    } finally {
      setDeleting(false);
    }
  };

  const filteredPayments = payments.filter((p) => {
    const q = search.toLowerCase();
    const projTitle = typeof p.project === "object" ? p.project?.title : "";
    const clientName = typeof p.client === "object" ? p.client?.name : "";
    const txnId = p.transactionId || "";

    const matchesSearch =
      projTitle.toLowerCase().includes(q) ||
      clientName.toLowerCase().includes(q) ||
      txnId.toLowerCase().includes(q) ||
      p.paymentMethod.toLowerCase().includes(q);

    const matchesStatus = statusFilter === "all" || p.status === statusFilter;
    const projId = typeof p.project === "object" ? p.project?._id : p.project;
    const matchesProject = projectFilter === "all" || projId === projectFilter;
    const cliId = typeof p.client === "object" ? p.client?._id : p.client;
    const matchesClient = clientFilter === "all" || cliId === clientFilter;

    return matchesSearch && matchesStatus && matchesProject && matchesClient;
  });

  const projectOptions = [
    { label: "All Projects", value: "all" },
    ...projects.map((p) => ({ label: p.title, value: p._id }))
  ];

  const clientOptions = [
    { label: "All Clients", value: "all" },
    ...clients.map((c) => ({ label: c.name, value: c._id }))
  ];

  const totalCollected = payments
    .filter((p) => p.status === "paid")
    .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);

  const totalPending = payments
    .filter((p) => p.status === "pending")
    .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header + Underline Tabs */}
      <div className="space-y-4">
        <h1 className="text-[22px] font-bold text-neutral-950 tracking-tight">Payments</h1>
        <div className="flex items-center gap-6 border-b border-neutral-200/80 overflow-x-auto">
          {STATUS_TABS.map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => setStatusFilter(t.value)}
              className={`pb-2.5 text-[13px] whitespace-nowrap border-b-2 transition-colors ${
                statusFilter === t.value
                  ? "border-[#22a524] text-neutral-950 font-semibold"
                  : "border-transparent text-neutral-500 hover:text-neutral-800 font-medium"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Financial Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-neutral-200/80">
          <span className="text-xs font-medium text-neutral-500">Total Collected</span>
          <div className="text-2xl font-bold text-[#22a524] mt-1 tabular-nums">
            ${totalCollected.toLocaleString()}
          </div>
          <p className="text-xs text-neutral-400 mt-1">From settled payments</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-neutral-200/80">
          <span className="text-xs font-medium text-neutral-500">Pending Invoices</span>
          <div className="text-2xl font-bold text-orange-600 mt-1 tabular-nums">
            ${totalPending.toLocaleString()}
          </div>
          <p className="text-xs text-neutral-400 mt-1">Awaiting client settlement</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-neutral-200/80">
          <span className="text-xs font-medium text-neutral-500">Total Records</span>
          <div className="text-2xl font-bold text-neutral-950 mt-1 tabular-nums">
            {payments.length}
          </div>
          <p className="text-xs text-neutral-400 mt-1">All logged transactions</p>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Find a payment or txn ID..."
            className="w-full sm:w-64"
          />
          <FilterDropdown
            value={projectFilter}
            onChange={setProjectFilter}
            options={projectOptions}
          />
          <FilterDropdown
            value={clientFilter}
            onChange={setClientFilter}
            options={clientOptions}
          />
          <button
            type="button"
            onClick={fetchData}
            title="Refresh"
            className="p-1.5 text-neutral-400 hover:text-neutral-700 rounded-md hover:bg-neutral-100 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        <Link
          href="/payments/new"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-md bg-[#22a524] hover:bg-[#1b8e1d] text-white text-[13px] font-semibold transition-colors shadow-xs self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Record Payment
        </Link>
      </div>

      {/* Main Content */}
      {loading ? (
        <LoadingSpinner text="Loading payments..." />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchData} />
      ) : filteredPayments.length === 0 ? (
        <EmptyState
          title={
            search || statusFilter !== "all" || projectFilter !== "all" || clientFilter !== "all"
              ? "No matching payments found"
              : "No payments recorded yet"
          }
          description={
            search || statusFilter !== "all" || projectFilter !== "all" || clientFilter !== "all"
              ? "Try adjusting your filters or search terms."
              : "Record your first payment or issue a project invoice."
          }
          actionLabel={
            search || statusFilter !== "all" || projectFilter !== "all" || clientFilter !== "all"
              ? undefined
              : "Record Payment"
          }
          actionHref={
            search || statusFilter !== "all" || projectFilter !== "all" || clientFilter !== "all"
              ? undefined
              : "/payments/new"
          }
          icon={CreditCard}
        />
      ) : (
        <div className="bg-white rounded-xl border border-neutral-200/80 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead>
                <tr className="border-b border-neutral-200/80 bg-neutral-50/60 text-xs font-medium text-neutral-500">
                  <th className="py-3 px-5">Amount</th>
                  <th className="py-3 px-5">Project &amp; Client</th>
                  <th className="py-3 px-5">Method</th>
                  <th className="py-3 px-5">Transaction ID</th>
                  <th className="py-3 px-5">Date</th>
                  <th className="py-3 px-5">Status</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {filteredPayments.map((pay) => {
                  const projectObj = typeof pay.project === "object" ? pay.project : null;
                  const clientObj = typeof pay.client === "object" ? pay.client : null;
                  return (
                    <tr key={pay._id} className="hover:bg-neutral-50/70 transition-colors">
                      <td className="py-3.5 px-5 font-bold text-neutral-950 tabular-nums">
                        ${Number(pay.amount || 0).toLocaleString()}
                      </td>
                      <td className="py-3.5 px-5 text-xs">
                        <p className="font-semibold text-neutral-900">
                          {projectObj?.title || "—"}
                        </p>
                        <p className="text-neutral-500 mt-0.5">{clientObj?.name || "—"}</p>
                      </td>
                      <td className="py-3.5 px-5 text-xs text-neutral-600 font-medium">
                        {pay.paymentMethod || "Bank Transfer"}
                      </td>
                      <td className="py-3.5 px-5 text-xs font-mono text-neutral-500">
                        {pay.transactionId || "—"}
                      </td>
                      <td className="py-3.5 px-5 text-xs text-neutral-500 tabular-nums">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-neutral-400" />
                          {pay.paymentDate
                            ? new Date(pay.paymentDate).toLocaleDateString()
                            : pay.dueDate
                            ? `Due ${new Date(pay.dueDate).toLocaleDateString()}`
                            : "—"}
                        </span>
                      </td>
                      <td className="py-3.5 px-5">
                        <StatusBadge status={pay.status} />
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            href={`/payments/${pay._id}/edit`}
                            title="Edit Payment"
                            className="p-1.5 text-neutral-400 hover:text-neutral-800 hover:bg-neutral-100 rounded-md transition-colors"
                          >
                            <Edit2 className="w-4 h-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => {
                              setPaymentToDelete(pay);
                              setDeleteModalOpen(true);
                            }}
                            title="Delete Payment"
                            className="p-1.5 text-neutral-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmationDialog
        isOpen={deleteModalOpen}
        onClose={() => {
          setDeleteModalOpen(false);
          setPaymentToDelete(null);
        }}
        onConfirm={handleDeleteConfirm}
        title="Delete Payment"
        itemName={paymentToDelete ? `$${paymentToDelete.amount}` : undefined}
        message="Are you sure you want to delete this payment record? This will adjust your revenue calculations."
        loading={deleting}
      />
    </div>
  );
}

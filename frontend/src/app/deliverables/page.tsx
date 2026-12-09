"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  PackageCheck,
  Plus,
  Edit2,
  Trash2,
  ExternalLink,
  Calendar,
  RefreshCw,
  Folder
} from "lucide-react";
import api from "@/lib/api";
import { Deliverable, Project } from "@/types";
import { useToast } from "@/components/ToastContext";
import SearchInput from "@/components/SearchInput";
import FilterDropdown from "@/components/FilterDropdown";
import StatusBadge from "@/components/StatusBadge";
import ConfirmationDialog from "@/components/ConfirmationDialog";
import LoadingSpinner from "@/components/LoadingSpinner";
import ErrorState from "@/components/ErrorState";
import EmptyState from "@/components/EmptyState";

const STATUS_TABS = [
  { label: "All Deliverables", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Submitted", value: "submitted" },
  { label: "Approved", value: "approved" },
  { label: "Rejected", value: "rejected" }
];

export default function DeliverablesPage() {
  const [deliverables, setDeliverables] = useState<Deliverable[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [projectFilter, setProjectFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deliverableToDelete, setDeliverableToDelete] = useState<Deliverable | null>(null);
  const [deleting, setDeleting] = useState(false);

  const { addToast } = useToast();

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [delivData, projectsData] = await Promise.all([
        api.deliverables.getAll(),
        api.projects.getAll().catch(() => [])
      ]);
      setDeliverables(delivData);
      setProjects(projectsData);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to load deliverables";
      setError(msg);
      addToast(msg, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    Promise.all([api.deliverables.getAll(), api.projects.getAll().catch(() => [])])
      .then(([delivData, projectsData]) => {
        if (cancelled) return;
        setDeliverables(delivData);
        setProjects(projectsData);
        setError(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const msg = err instanceof Error ? err.message : "Failed to load deliverables";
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
    if (!deliverableToDelete) return;
    try {
      setDeleting(true);
      await api.deliverables.delete(deliverableToDelete._id);
      addToast(`Deliverable "${deliverableToDelete.title}" deleted successfully`, "success");
      setDeliverables((prev) => prev.filter((d) => d._id !== deliverableToDelete._id));
      setDeleteModalOpen(false);
      setDeliverableToDelete(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to delete deliverable";
      addToast(msg, "error");
    } finally {
      setDeleting(false);
    }
  };

  const filteredDeliverables = deliverables.filter((d) => {
    const q = search.toLowerCase();
    const matchesSearch =
      d.title.toLowerCase().includes(q) ||
      (d.description && d.description.toLowerCase().includes(q));

    const matchesStatus = statusFilter === "all" || d.status === statusFilter;
    const projectId = typeof d.project === "object" ? d.project?._id : d.project;
    const matchesProject = projectFilter === "all" || projectId === projectFilter;

    return matchesSearch && matchesStatus && matchesProject;
  });

  const projectOptions = [
    { label: "All Projects", value: "all" },
    ...projects.map((p) => ({ label: p.title, value: p._id }))
  ];

  return (
    <div className="space-y-6">
      {/* Header + Underline Tabs */}
      <div className="space-y-4">
        <h1 className="text-[22px] font-bold text-neutral-950 tracking-tight">Deliverables</h1>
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

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Find a deliverable..."
            className="w-full sm:w-64"
          />
          <FilterDropdown
            value={projectFilter}
            onChange={setProjectFilter}
            options={projectOptions}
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
          href="/deliverables/new"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-md bg-[#22a524] hover:bg-[#1b8e1d] text-white text-[13px] font-semibold transition-colors shadow-xs self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Submit Deliverable
        </Link>
      </div>

      {/* Main Content */}
      {loading ? (
        <LoadingSpinner text="Loading deliverables..." />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchData} />
      ) : filteredDeliverables.length === 0 ? (
        <EmptyState
          title={
            search || projectFilter !== "all" || statusFilter !== "all"
              ? "No matching deliverables found"
              : "No deliverables submitted yet"
          }
          description={
            search || projectFilter !== "all" || statusFilter !== "all"
              ? "Try adjusting your filters or search keywords."
              : "Upload or submit your first client deliverable for approval."
          }
          actionLabel={
            search || projectFilter !== "all" || statusFilter !== "all"
              ? undefined
              : "Submit Deliverable"
          }
          actionHref={
            search || projectFilter !== "all" || statusFilter !== "all"
              ? undefined
              : "/deliverables/new"
          }
          icon={PackageCheck}
        />
      ) : (
        <div className="bg-white rounded-xl border border-neutral-200/80 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead>
                <tr className="border-b border-neutral-200/80 bg-neutral-50/60 text-xs font-medium text-neutral-500">
                  <th className="py-3 px-5">Deliverable</th>
                  <th className="py-3 px-5">Project</th>
                  <th className="py-3 px-5">Resource / File</th>
                  <th className="py-3 px-5">Due Date</th>
                  <th className="py-3 px-5">Status</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {filteredDeliverables.map((deliv) => {
                  const projectObj = typeof deliv.project === "object" ? deliv.project : null;
                  return (
                    <tr key={deliv._id} className="hover:bg-neutral-50/70 transition-colors">
                      <td className="py-3.5 px-5">
                        <span className="font-semibold text-neutral-900 block">
                          {deliv.title}
                        </span>
                        {deliv.description && (
                          <p className="text-xs text-neutral-500 truncate max-w-xs mt-0.5">
                            {deliv.description}
                          </p>
                        )}
                      </td>
                      <td className="py-3.5 px-5 text-xs text-neutral-600">
                        {projectObj ? (
                          <Link
                            href={`/projects/${projectObj._id}`}
                            className="font-medium text-neutral-700 hover:text-[#22a524] inline-flex items-center gap-1.5"
                          >
                            <Folder className="w-3.5 h-3.5 text-neutral-400" />
                            {projectObj.title}
                          </Link>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="py-3.5 px-5 text-xs">
                        {deliv.fileUrl ? (
                          <a
                            href={deliv.fileUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 font-medium text-[#22a524] hover:text-[#1b8e1d] hover:underline"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            Open Asset
                          </a>
                        ) : (
                          <span className="text-neutral-400 italic">No link</span>
                        )}
                      </td>
                      <td className="py-3.5 px-5 text-xs text-neutral-500 tabular-nums">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-neutral-400" />
                          {deliv.dueDate ? new Date(deliv.dueDate).toLocaleDateString() : "—"}
                        </span>
                      </td>
                      <td className="py-3.5 px-5">
                        <StatusBadge status={deliv.status} />
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            href={`/deliverables/${deliv._id}/edit`}
                            title="Edit Deliverable"
                            className="p-1.5 text-neutral-400 hover:text-neutral-800 hover:bg-neutral-100 rounded-md transition-colors"
                          >
                            <Edit2 className="w-4 h-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => {
                              setDeliverableToDelete(deliv);
                              setDeleteModalOpen(true);
                            }}
                            title="Delete Deliverable"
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
          setDeliverableToDelete(null);
        }}
        onConfirm={handleDeleteConfirm}
        title="Delete Deliverable"
        itemName={deliverableToDelete?.title}
        message="Are you sure you want to delete this deliverable submission?"
        loading={deleting}
      />
    </div>
  );
}

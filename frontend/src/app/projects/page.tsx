"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Briefcase,
  Plus,
  Eye,
  Edit2,
  Trash2,
  Calendar,
  User,
  RefreshCw
} from "lucide-react";
import api from "@/lib/api";
import { Project, Client } from "@/types";
import { useToast } from "@/components/ToastContext";
import SearchInput from "@/components/SearchInput";
import FilterDropdown from "@/components/FilterDropdown";
import StatusBadge from "@/components/StatusBadge";
import ConfirmationDialog from "@/components/ConfirmationDialog";
import LoadingSpinner from "@/components/LoadingSpinner";
import ErrorState from "@/components/ErrorState";
import EmptyState from "@/components/EmptyState";

const STATUS_TABS = [
  { label: "All Projects", value: "all" },
  { label: "In Progress", value: "in-progress" },
  { label: "To Do", value: "pending" },
  { label: "Completed", value: "completed" }
];

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [clientFilter, setClientFilter] = useState("all");

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);
  const [deleting, setDeleting] = useState(false);

  const { addToast } = useToast();

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [projectsData, clientsData] = await Promise.all([
        api.projects.getAll(),
        api.clients.getAll().catch(() => [])
      ]);
      setProjects(projectsData);
      setClients(clientsData);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to load projects";
      setError(msg);
      addToast(msg, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    Promise.all([api.projects.getAll(), api.clients.getAll().catch(() => [])])
      .then(([projectsData, clientsData]) => {
        if (cancelled) return;
        setProjects(projectsData);
        setClients(clientsData);
        setError(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const msg = err instanceof Error ? err.message : "Failed to load projects";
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
    if (!projectToDelete) return;
    try {
      setDeleting(true);
      await api.projects.delete(projectToDelete._id);
      addToast(`Project "${projectToDelete.title}" deleted successfully`, "success");
      setProjects((prev) => prev.filter((p) => p._id !== projectToDelete._id));
      setDeleteModalOpen(false);
      setProjectToDelete(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to delete project";
      addToast(msg, "error");
    } finally {
      setDeleting(false);
    }
  };

  const filteredProjects = projects.filter((p) => {
    const q = search.toLowerCase();
    const matchesSearch =
      p.title.toLowerCase().includes(q) ||
      (p.description && p.description.toLowerCase().includes(q));

    const matchesStatus = statusFilter === "all" || p.status === statusFilter;
    const clientId = typeof p.client === "object" ? p.client?._id : p.client;
    const matchesClient = clientFilter === "all" || clientId === clientFilter;

    return matchesSearch && matchesStatus && matchesClient;
  });

  const clientOptions = [
    { label: "All Clients", value: "all" },
    ...clients.map((c) => ({ label: c.name, value: c._id }))
  ];

  return (
    <div className="space-y-6">
      {/* Header + Underline Tabs */}
      <div className="space-y-4">
        <h1 className="text-[22px] font-bold text-neutral-950 tracking-tight">Projects</h1>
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
            placeholder="Find a project..."
            className="w-full sm:w-64"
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
          href="/projects/new"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-md bg-[#22a524] hover:bg-[#1b8e1d] text-white text-[13px] font-semibold transition-colors shadow-xs self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          New Project
        </Link>
      </div>

      {/* Main Content */}
      {loading ? (
        <LoadingSpinner text="Loading projects..." />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchData} />
      ) : filteredProjects.length === 0 ? (
        <EmptyState
          title={
            search || statusFilter !== "all" || clientFilter !== "all"
              ? "No matching projects"
              : "No projects created yet"
          }
          description={
            search || statusFilter !== "all" || clientFilter !== "all"
              ? "Try adjusting your filters or search keywords."
              : "Create your first project to start tracking deliverables and tasks."
          }
          actionLabel={
            search || statusFilter !== "all" || clientFilter !== "all"
              ? undefined
              : "New Project"
          }
          actionHref={
            search || statusFilter !== "all" || clientFilter !== "all"
              ? undefined
              : "/projects/new"
          }
          icon={Briefcase}
        />
      ) : (
        <div className="bg-white rounded-xl border border-neutral-200/80 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead>
                <tr className="border-b border-neutral-200/80 bg-neutral-50/60 text-xs font-medium text-neutral-500">
                  <th className="py-3 px-5">Project</th>
                  <th className="py-3 px-5">Client</th>
                  <th className="py-3 px-5">Budget</th>
                  <th className="py-3 px-5">Deadline</th>
                  <th className="py-3 px-5">Status</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {filteredProjects.map((project) => {
                  const clientObj = typeof project.client === "object" ? project.client : null;
                  return (
                    <tr key={project._id} className="hover:bg-neutral-50/70 transition-colors">
                      <td className="py-3.5 px-5">
                        <Link
                          href={`/projects/${project._id}`}
                          className="font-semibold text-neutral-900 hover:text-[#22a524] block transition-colors"
                        >
                          {project.title}
                        </Link>
                        {project.description && (
                          <p className="text-xs text-neutral-500 truncate max-w-xs mt-0.5">
                            {project.description}
                          </p>
                        )}
                      </td>
                      <td className="py-3.5 px-5 text-xs text-neutral-600">
                        {clientObj ? (
                          <Link
                            href={`/clients/${clientObj._id}`}
                            className="font-medium text-neutral-700 hover:text-[#22a524] inline-flex items-center gap-1.5"
                          >
                            <User className="w-3.5 h-3.5 text-neutral-400" />
                            {clientObj.name}
                          </Link>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="py-3.5 px-5 text-xs font-semibold text-neutral-900 tabular-nums">
                        ${Number(project.budget || 0).toLocaleString()}
                      </td>
                      <td className="py-3.5 px-5 text-xs text-neutral-500 tabular-nums">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-neutral-400" />
                          {project.deadline
                            ? new Date(project.deadline).toLocaleDateString()
                            : "—"}
                        </span>
                      </td>
                      <td className="py-3.5 px-5">
                        <StatusBadge status={project.status} />
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            href={`/projects/${project._id}`}
                            title="View Project"
                            className="p-1.5 text-neutral-400 hover:text-[#22a524] hover:bg-[#eefaf0] rounded-md transition-colors"
                          >
                            <Eye className="w-4 h-4" />
                          </Link>
                          <Link
                            href={`/projects/${project._id}/edit`}
                            title="Edit Project"
                            className="p-1.5 text-neutral-400 hover:text-neutral-800 hover:bg-neutral-100 rounded-md transition-colors"
                          >
                            <Edit2 className="w-4 h-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => {
                              setProjectToDelete(project);
                              setDeleteModalOpen(true);
                            }}
                            title="Delete Project"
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
          setProjectToDelete(null);
        }}
        onConfirm={handleDeleteConfirm}
        title="Delete Project"
        itemName={projectToDelete?.title}
        message="Are you sure you want to delete this project? Associated tasks, deliverables, and payment links will be affected."
        loading={deleting}
      />
    </div>
  );
}

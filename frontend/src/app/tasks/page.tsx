"use client";

import React, { useEffect, useState, useRef } from "react";
import Link from "next/link";
import {
  CheckSquare,
  Plus,
  Search,
  Edit2,
  Trash2,
  ListFilter,
  Kanban,
  Table2,
  CheckCircle2,
  ChevronDown,
  Folder
} from "lucide-react";
import api from "@/lib/api";
import { Task, Project, TaskStatus } from "@/types";
import { useToast } from "@/components/ToastContext";
import StatusBadge from "@/components/StatusBadge";
import ConfirmationDialog from "@/components/ConfirmationDialog";
import LoadingSpinner from "@/components/LoadingSpinner";
import ErrorState from "@/components/ErrorState";
import EmptyState from "@/components/EmptyState";

const COLUMNS: {
  status: TaskStatus;
  label: string;
  pillBg: string;
  dotColor: string;
}[] = [
  {
    status: "pending",
    label: "To Do",
    pillBg: "bg-[#f3effd]",
    dotColor: "bg-[#6d28d9]"
  },
  {
    status: "in-progress",
    label: "In Progress",
    pillBg: "bg-[#eaf6fd]",
    dotColor: "bg-[#38bdf8]"
  },
  {
    status: "completed",
    label: "Completed",
    pillBg: "bg-[#fff1e6]",
    dotColor: "bg-[#fb923c]"
  }
];

function getInitials(name?: string): string {
  if (!name) return "";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function formatShortDate(dateStr?: string): string {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US", { month: "short", day: "2-digit" });
}

function isUrgentOrOverdue(dateStr?: string, status?: TaskStatus): boolean {
  if (!dateStr || status === "completed") return false;
  const due = new Date(dateStr).getTime();
  const threeDaysFromNow = Date.now() + 3 * 24 * 60 * 60 * 1000;
  return due <= threeDaysFromNow;
}

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [viewMode, setViewMode] = useState<"board" | "table">("board");
  const [viewMenuOpen, setViewMenuOpen] = useState(false);

  const [search, setSearch] = useState("");
  const [projectFilter, setProjectFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<TaskStatus | null>(null);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtersRef = useRef<HTMLDivElement>(null);
  const viewMenuRef = useRef<HTMLDivElement>(null);

  const { addToast } = useToast();

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (filtersRef.current && !filtersRef.current.contains(target)) {
        setFiltersOpen(false);
      }
      if (viewMenuRef.current && !viewMenuRef.current.contains(target)) {
        setViewMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  const fetchData = React.useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [tasksData, projectsData] = await Promise.all([
        api.tasks.getAll(),
        api.projects.getAll().catch(() => [])
      ]);
      setTasks(tasksData);
      setProjects(projectsData);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to load tasks";
      setError(msg);
      addToast(msg, "error");
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    let cancelled = false;
    Promise.all([api.tasks.getAll(), api.projects.getAll().catch(() => [])])
      .then(([tasksData, projectsData]) => {
        if (cancelled) return;
        setTasks(tasksData);
        setProjects(projectsData);
        setError(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const msg = err instanceof Error ? err.message : "Failed to load tasks";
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

  const handleStatusChange = async (task: Task, nextStatus: TaskStatus) => {
    if (task.status === nextStatus) return;
    const prevTasks = tasks;
    setTasks((prev) =>
      prev.map((t) => (t._id === task._id ? { ...t, status: nextStatus } : t))
    );
    try {
      const updated = await api.tasks.update(task._id, { status: nextStatus });
      setTasks((prev) => prev.map((t) => (t._id === task._id ? updated : t)));
      addToast(
        `Moved "${task.title}" to ${
          COLUMNS.find((c) => c.status === nextStatus)?.label || nextStatus
        }`,
        "success"
      );
    } catch (err: unknown) {
      setTasks(prevTasks);
      const msg = err instanceof Error ? err.message : "Failed to update task";
      addToast(msg, "error");
    }
  };

  const handleDeleteConfirm = async () => {
    if (!taskToDelete) return;
    try {
      setDeleting(true);
      await api.tasks.delete(taskToDelete._id);
      addToast(`Task "${taskToDelete.title}" deleted`, "success");
      setTasks((prev) => prev.filter((t) => t._id !== taskToDelete._id));
      setDeleteModalOpen(false);
      setTaskToDelete(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to delete task";
      addToast(msg, "error");
    } finally {
      setDeleting(false);
    }
  };

  const filteredTasks = tasks.filter((t) => {
    const q = search.toLowerCase();
    const projectObj = typeof t.project === "object" ? t.project : null;
    const matchesSearch =
      t.title.toLowerCase().includes(q) ||
      (t.description && t.description.toLowerCase().includes(q)) ||
      (t.assignedTo && t.assignedTo.toLowerCase().includes(q)) ||
      (projectObj?.title && projectObj.title.toLowerCase().includes(q));

    const matchesStatus = statusFilter === "all" || t.status === statusFilter;
    const matchesPriority = priorityFilter === "all" || t.priority === priorityFilter;
    const projectId = typeof t.project === "object" ? t.project?._id : t.project;
    const matchesProject = projectFilter === "all" || projectId === projectFilter;

    return matchesSearch && matchesStatus && matchesPriority && matchesProject;
  });

  const activeFilterCount =
    (projectFilter !== "all" ? 1 : 0) +
    (priorityFilter !== "all" ? 1 : 0) +
    (statusFilter !== "all" ? 1 : 0);

  return (
    <div className="space-y-6">
      {/* Title + Underline Header */}
      <div className="space-y-4">
        <h1 className="text-[22px] font-bold text-neutral-950 tracking-tight">Tasks</h1>
        <div className="flex items-center gap-6 border-b border-neutral-200/80">
          <button
            type="button"
            onClick={() => setStatusFilter("all")}
            className={`pb-2.5 text-[13px] border-b-2 transition-colors ${
              statusFilter === "all"
                ? "border-[#22a524] text-neutral-950 font-semibold"
                : "border-transparent text-neutral-500 hover:text-neutral-800 font-medium"
            }`}
          >
            Tasks
          </button>
        </div>
      </div>

      {/* Toolbar Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Find a task */}
          <div className="relative w-full sm:w-56">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-2.5 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Find a task"
              className="w-full pl-9 pr-3 py-1.5 text-[13px] bg-white border border-neutral-200/90 rounded-md text-neutral-900 placeholder-neutral-400 focus:outline-none focus:border-[#22a524] transition-colors"
            />
          </div>

          {/* Filters Popover Button */}
          <div className="relative" ref={filtersRef}>
            <button
              type="button"
              onClick={() => setFiltersOpen((p) => !p)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-[13px] font-medium transition-colors ${
                activeFilterCount > 0
                  ? "border-[#22a524]/40 bg-[#eefaf0] text-[#1b8e1d]"
                  : "border-neutral-200/90 bg-white text-neutral-700 hover:bg-neutral-50"
              }`}
            >
              <ListFilter className="w-3.5 h-3.5" />
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="ml-0.5 px-1.5 py-0.2 rounded-full bg-[#22a524] text-white text-[10px] font-semibold">
                  {activeFilterCount}
                </span>
              )}
            </button>

            {filtersOpen && (
              <div className="absolute left-0 mt-2 w-64 bg-white border border-neutral-200 rounded-xl shadow-xl p-4 z-40 space-y-3 text-xs">
                <div>
                  <label className="block text-[11px] font-semibold text-neutral-700 mb-1">
                    Project
                  </label>
                  <select
                    value={projectFilter}
                    onChange={(e) => setProjectFilter(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-neutral-200 rounded-lg text-xs text-neutral-800 focus:outline-none focus:border-[#22a524]"
                  >
                    <option value="all">All Projects</option>
                    {projects.map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-neutral-700 mb-1">
                    Status
                  </label>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-neutral-200 rounded-lg text-xs text-neutral-800 focus:outline-none focus:border-[#22a524]"
                  >
                    <option value="all">All Statuses</option>
                    <option value="pending">To Do</option>
                    <option value="in-progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-neutral-700 mb-1">
                    Priority
                  </label>
                  <select
                    value={priorityFilter}
                    onChange={(e) => setPriorityFilter(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-neutral-200 rounded-lg text-xs text-neutral-800 focus:outline-none focus:border-[#22a524]"
                  >
                    <option value="all">All Priorities</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>
                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setProjectFilter("all");
                      setPriorityFilter("all");
                      setStatusFilter("all");
                    }}
                    className="text-[11px] font-medium text-[#22a524] hover:underline"
                  >
                    Reset filters
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Board / Table View Switcher */}
          <div className="relative" ref={viewMenuRef}>
            <button
              type="button"
              onClick={() => setViewMenuOpen((p) => !p)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-neutral-200/90 bg-white hover:bg-neutral-50 text-[13px] font-medium text-neutral-700 transition-colors"
            >
              {viewMode === "board" ? (
                <Kanban className="w-3.5 h-3.5 text-neutral-500" />
              ) : (
                <Table2 className="w-3.5 h-3.5 text-neutral-500" />
              )}
              <span>{viewMode === "board" ? "Board" : "List"}</span>
              <ChevronDown className="w-3 h-3 text-neutral-400" />
            </button>

            {viewMenuOpen && (
              <div className="absolute left-0 mt-1.5 w-36 bg-white border border-neutral-200 rounded-lg shadow-lg p-1 z-40 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setViewMode("board");
                    setViewMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-left ${
                    viewMode === "board"
                      ? "bg-[#eefaf0] text-[#1b8e1d] font-semibold"
                      : "text-neutral-700 hover:bg-neutral-50"
                  }`}
                >
                  <Kanban className="w-3.5 h-3.5" />
                  Board
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setViewMode("table");
                    setViewMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-left ${
                    viewMode === "table"
                      ? "bg-[#eefaf0] text-[#1b8e1d] font-semibold"
                      : "text-neutral-700 hover:bg-neutral-50"
                  }`}
                >
                  <Table2 className="w-3.5 h-3.5" />
                  List
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right: Green "New Task" Button */}
        <Link
          href="/tasks/new"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-md bg-[#22a524] hover:bg-[#1b8e1d] text-white text-[13px] font-semibold transition-colors shadow-xs self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Task</span>
        </Link>
      </div>

      {/* Main Content */}
      {loading ? (
        <LoadingSpinner text="Loading tasks..." />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchData} />
      ) : viewMode === "board" ? (
        /* 3-Column Kanban Board */
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start pt-1">
          {COLUMNS.map((col) => {
            const columnTasks = filteredTasks.filter((t) => t.status === col.status);
            const isDropTarget = dragOverColumn === col.status;

            return (
              <div
                key={col.status}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverColumn(col.status);
                }}
                onDragLeave={() => setDragOverColumn(null)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOverColumn(null);
                  if (draggedTaskId) {
                    const found = tasks.find((t) => t._id === draggedTaskId);
                    if (found) handleStatusChange(found, col.status);
                    setDraggedTaskId(null);
                  }
                }}
                className={`rounded-xl p-1.5 transition-colors ${
                  isDropTarget ? "bg-[#eefaf0]/70 ring-1 ring-[#22a524]/30" : ""
                }`}
              >
                {/* Column Header Pill */}
                <div className="mb-3.5 flex items-center justify-between">
                  <span
                    className={`inline-flex items-center gap-2 px-3 py-1 rounded-md text-xs font-semibold text-neutral-800 ${col.pillBg}`}
                  >
                    <span className={`w-2 h-2 rounded-full ${col.dotColor}`} />
                    {col.label}
                  </span>
                  <span className="text-[11px] font-medium text-neutral-400 pr-1">
                    {columnTasks.length}
                  </span>
                </div>

                {/* Task Cards Stack */}
                <div className="space-y-3">
                  {columnTasks.map((task) => {
                    const projectObj =
                      typeof task.project === "object" ? task.project : null;
                    const shortDate = formatShortDate(task.dueDate);
                    const urgent = isUrgentOrOverdue(task.dueDate, task.status);
                    const initials = getInitials(task.assignedTo);

                    return (
                      <div
                        key={task._id}
                        draggable
                        onDragStart={() => setDraggedTaskId(task._id)}
                        onDragEnd={() => {
                          setDraggedTaskId(null);
                          setDragOverColumn(null);
                        }}
                        className="group bg-white border border-neutral-200/80 rounded-lg p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:shadow-[0_4px_14px_rgba(0,0,0,0.06)] hover:border-neutral-300/80 transition-all cursor-grab active:cursor-grabbing"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={`/tasks/${task._id}/edit`}
                            className={`text-[13px] font-semibold leading-snug hover:text-[#22a524] transition-colors ${
                              task.status === "completed"
                                ? "line-through text-neutral-400"
                                : "text-neutral-900"
                            }`}
                          >
                            {task.title}
                          </Link>

                          {/* Subtle Hover Actions */}
                          <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                            <Link
                              href={`/tasks/${task._id}/edit`}
                              title="Edit task"
                              className="p-1 rounded text-neutral-400 hover:text-neutral-800 hover:bg-neutral-100 transition-colors"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => {
                                setTaskToDelete(task);
                                setDeleteModalOpen(true);
                              }}
                              title="Delete task"
                              className="p-1 rounded text-neutral-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Project Subtitle */}
                        <div className="text-[12px] text-neutral-500 mt-1 truncate">
                          {projectObj?.title || "No project"}
                        </div>

                        {/* Card Footer: Due Date + Assignee Initials */}
                        <div className="mt-4 flex items-center justify-between">
                          <span
                            className={`text-[11px] font-medium tabular-nums ${
                              urgent ? "text-[#e05a47]" : "text-neutral-400"
                            }`}
                          >
                            {shortDate || "No due date"}
                          </span>

                          {initials ? (
                            <span
                              title={task.assignedTo}
                              className="w-6 h-6 rounded-sm bg-neutral-800 text-white text-[10px] font-semibold flex items-center justify-center shrink-0"
                            >
                              {initials}
                            </span>
                          ) : (
                            <span className="w-6 h-6 rounded-sm bg-neutral-100 text-neutral-400 text-[10px] font-medium flex items-center justify-center shrink-0">
                              —
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  <Link
                    href="/tasks/new"
                    className="inline-flex items-center gap-1.5 px-1.5 py-1.5 text-xs font-medium text-neutral-400 hover:text-neutral-800 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>New Task</span>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      ) : filteredTasks.length === 0 ? (
        <EmptyState
          title="No matching tasks found"
          description="Try adjusting your search or create a new task."
          actionLabel="New Task"
          actionHref="/tasks/new"
          icon={CheckSquare}
        />
      ) : (
        /* Clean List / Table View */
        <div className="bg-white border border-neutral-200/80 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead>
                <tr className="border-b border-neutral-200/80 bg-neutral-50/60 text-xs font-medium text-neutral-500">
                  <th className="py-3 px-5">Task</th>
                  <th className="py-3 px-5">Project</th>
                  <th className="py-3 px-5">Assignee</th>
                  <th className="py-3 px-5">Priority</th>
                  <th className="py-3 px-5">Due Date</th>
                  <th className="py-3 px-5">Status</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {filteredTasks.map((task) => {
                  const projectObj =
                    typeof task.project === "object" ? task.project : null;
                  return (
                    <tr key={task._id} className="hover:bg-neutral-50/70 transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() =>
                              handleStatusChange(
                                task,
                                task.status === "completed" ? "in-progress" : "completed"
                              )
                            }
                            className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                              task.status === "completed"
                                ? "bg-[#22a524] border-[#22a524] text-white"
                                : "border-neutral-300 hover:border-[#22a524]"
                            }`}
                          >
                            {task.status === "completed" && (
                              <CheckCircle2 className="w-3 h-3" />
                            )}
                          </button>
                          <span
                            className={`font-semibold ${
                              task.status === "completed"
                                ? "line-through text-neutral-400"
                                : "text-neutral-900"
                            }`}
                          >
                            {task.title}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-5 text-xs text-neutral-600">
                        {projectObj ? (
                          <Link
                            href={`/projects/${projectObj._id}`}
                            className="inline-flex items-center gap-1.5 hover:text-[#22a524]"
                          >
                            <Folder className="w-3.5 h-3.5 text-neutral-400" />
                            {projectObj.title}
                          </Link>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="py-3.5 px-5 text-xs text-neutral-600">
                        {task.assignedTo || <span className="text-neutral-400">—</span>}
                      </td>
                      <td className="py-3.5 px-5">
                        <StatusBadge status={task.priority} type="priority" />
                      </td>
                      <td className="py-3.5 px-5 text-xs tabular-nums">
                        <span
                          className={
                            isUrgentOrOverdue(task.dueDate, task.status)
                              ? "text-[#e05a47] font-medium"
                              : "text-neutral-500"
                          }
                        >
                          {formatShortDate(task.dueDate) || "—"}
                        </span>
                      </td>
                      <td className="py-3.5 px-5">
                        <StatusBadge status={task.status} />
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <Link
                            href={`/tasks/${task._id}/edit`}
                            title="Edit"
                            className="p-1.5 rounded-md text-neutral-400 hover:text-neutral-800 hover:bg-neutral-100"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => {
                              setTaskToDelete(task);
                              setDeleteModalOpen(true);
                            }}
                            title="Delete"
                            className="p-1.5 rounded-md text-neutral-400 hover:text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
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
          setTaskToDelete(null);
        }}
        onConfirm={handleDeleteConfirm}
        title="Delete Task"
        itemName={taskToDelete?.title}
        message="Are you sure you want to delete this task? This action cannot be undone."
        loading={deleting}
      />
    </div>
  );
}

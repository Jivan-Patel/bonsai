"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { Project, TaskPriority, TaskStatus } from "@/types";
import { useToast } from "@/components/ToastContext";
import PageHeader from "@/components/PageHeader";
import { FormInput, FormTextarea } from "@/components/FormInput";
import FormSelect from "@/components/FormSelect";
import LoadingSpinner from "@/components/LoadingSpinner";

export default function NewTaskPage() {
  const router = useRouter();
  const { addToast } = useToast();

  const [projects, setProjects] = useState<Project[]>([]);
  const [loadingProjects, setLoadingProjects] = useState(true);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    project: "",
    assignedTo: "",
    priority: "medium",
    status: "pending",
    dueDate: ""
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    api.projects
      .getAll()
      .then((data) => {
        if (cancelled) return;
        setProjects(data);
        if (data.length > 0) {
          setFormData((prev) => ({ ...prev, project: data[0]._id }));
        }
      })
      .catch(() => {
        if (!cancelled) addToast("Failed to load projects list", "error");
      })
      .finally(() => {
        if (!cancelled) setLoadingProjects(false);
      });

    return () => {
      cancelled = true;
    };
  }, [addToast]);

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!formData.title.trim()) errs.title = "Task title is required";
    if (!formData.project) errs.project = "Please select a project";

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      setSubmitting(true);
      await api.tasks.create({
        title: formData.title,
        description: formData.description,
        project: formData.project,
        assignedTo: formData.assignedTo,
        priority: formData.priority as TaskPriority,
        status: formData.status as TaskStatus,
        dueDate: formData.dueDate || undefined
      });
      addToast("Task created successfully!", "success");
      router.push("/tasks");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to create task";
      addToast(msg, "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingProjects) {
    return <LoadingSpinner text="Loading projects..." />;
  }

  const projectOptions = projects.map((p) => ({
    label: p.title,
    value: p._id
  }));

  const priorityOptions = [
    { label: "Low", value: "low" },
    { label: "Medium", value: "medium" },
    { label: "High", value: "high" }
  ];

  const statusOptions = [
    { label: "Pending", value: "pending" },
    { label: "In Progress", value: "in-progress" },
    { label: "Completed", value: "completed" }
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <PageHeader
        title="Create New Task"
        subtitle="Add a trackable task under an active project scope."
        backHref="/tasks"
      />

      {projects.length === 0 ? (
        <div className="bg-white p-8 rounded-xl border border-neutral-200/80 text-center space-y-4">
          <p className="text-sm text-neutral-600">
            You need at least one project before creating tasks.
          </p>
          <button
            onClick={() => router.push("/projects/new")}
            className="px-4 py-2 rounded-lg bg-[#22a524] hover:bg-[#1b8e1d] text-white text-sm font-semibold transition-all"
          >
            Create Project First
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="bg-white p-6 sm:p-8 rounded-xl border border-neutral-200/80 space-y-6">
          <FormInput
            label="Task Title"
            placeholder="e.g. Implement stripe webhook handler"
            required
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            error={errors.title}
          />

          <FormTextarea
            label="Task Description"
            placeholder="Technical details, acceptance criteria, links..."
            rows={3}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <FormSelect
              label="Associated Project"
              required
              options={projectOptions}
              value={formData.project}
              onChange={(e) => setFormData({ ...formData, project: e.target.value })}
              error={errors.project}
            />
            <FormInput
              label="Assigned To"
              placeholder="e.g. Alex Frontend"
              value={formData.assignedTo}
              onChange={(e) => setFormData({ ...formData, assignedTo: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <FormSelect
              label="Priority"
              options={priorityOptions}
              value={formData.priority}
              onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
            />
            <FormSelect
              label="Status"
              options={statusOptions}
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            />
            <FormInput
              label="Due Date"
              type="date"
              value={formData.dueDate}
              onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-neutral-100">
            <button
              type="button"
              onClick={() => router.push("/tasks")}
              className="px-4 py-2 rounded-lg text-sm font-medium text-neutral-700 hover:bg-neutral-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-lg bg-[#22a524] hover:bg-[#1b8e1d] text-white text-sm font-semibold transition-all disabled:opacity-50"
            >
              {submitting ? "Creating Task..." : "Create Task"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}


"use client";

import React, { useState } from "react";
import { Server, Globe, RefreshCw } from "lucide-react";
import api from "@/lib/api";
import { BRAND } from "@/lib/brand";
import { useToast } from "@/components/ToastContext";
import PageHeader from "@/components/PageHeader";

export default function SettingsPage() {
  const [testingApi, setTestingApi] = useState(false);
  const [apiStatus, setApiStatus] = useState<string | null>(null);
  const { addToast } = useToast();

  const handleTestConnection = async () => {
    try {
      setTestingApi(true);
      setApiStatus(null);
      const res = await api.dashboard.getStats();
      if (res.success) {
        setApiStatus("Connected: API responding normally with live MongoDB connection.");
        addToast("Backend connection verified successfully!", "success");
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to reach API server";
      setApiStatus(`Connection error: ${msg}`);
      addToast(msg, "error");
    } finally {
      setTestingApi(false);
    }
  };

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeader
        title="Settings"
        subtitle="Manage workspace preferences, API endpoints, and platform parameters."
      />

      {/* Backend API & Database Configuration */}
      <div className="bg-white p-6 rounded-xl border border-neutral-200/80 space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#eefaf0] border border-[#22a524]/15 flex items-center justify-center text-[#22a524]">
            <Server className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-neutral-950">Backend API Endpoint</h3>
            <p className="text-xs text-neutral-500">
              Configured API gateway and database connection
            </p>
          </div>
        </div>

        <div className="p-4 rounded-lg bg-neutral-50/80 border border-neutral-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-medium text-neutral-400 block mb-1">
              Active Base URL
            </span>
            <code className="text-xs font-mono font-semibold text-[#1b8e1d] bg-[#eefaf0] px-2.5 py-1 rounded border border-[#22a524]/20">
              {apiUrl}
            </code>
          </div>
          <button
            type="button"
            onClick={handleTestConnection}
            disabled={testingApi}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md bg-[#22a524] hover:bg-[#1b8e1d] text-white text-xs font-semibold transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${testingApi ? "animate-spin" : ""}`} />
            {testingApi ? "Testing..." : "Test Health"}
          </button>
        </div>

        {apiStatus && (
          <div
            className={`p-3.5 rounded-lg border text-xs font-medium ${
              apiStatus.includes("Connected")
                ? "bg-[#eefaf0] border-[#22a524]/30 text-[#1b8e1d]"
                : "bg-rose-50 border-rose-200 text-rose-800"
            }`}
          >
            {apiStatus}
          </div>
        )}
      </div>

      {/* Workspace Information */}
      <div className="bg-white p-6 rounded-xl border border-neutral-200/80 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-neutral-100 border border-neutral-200/80 flex items-center justify-center text-neutral-600">
            <Globe className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-neutral-950">Workspace Information</h3>
            <p className="text-xs text-neutral-500">Platform and system version specs</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
          <div className="p-4 rounded-lg bg-neutral-50/70 border border-neutral-200/60">
            <span className="text-[11px] font-medium text-neutral-400 block mb-1">
              Workspace Brand
            </span>
            <span className="text-sm font-semibold text-neutral-900">
              {BRAND.displayName} Workspace
            </span>
          </div>
          <div className="p-4 rounded-lg bg-neutral-50/70 border border-neutral-200/60">
            <span className="text-[11px] font-medium text-neutral-400 block mb-1">
              Framework &amp; Environment
            </span>
            <span className="text-sm font-semibold text-neutral-900">
              Next.js App Router (TypeScript)
            </span>
          </div>
          <div className="p-4 rounded-lg bg-neutral-50/70 border border-neutral-200/60">
            <span className="text-[11px] font-medium text-neutral-400 block mb-1">
              Database
            </span>
            <span className="text-sm font-semibold text-neutral-900">
              MongoDB with Mongoose ORM
            </span>
          </div>
          <div className="p-4 rounded-lg bg-neutral-50/70 border border-neutral-200/60">
            <span className="text-[11px] font-medium text-neutral-400 block mb-1">
              Currency
            </span>
            <span className="text-sm font-semibold text-neutral-900">USD ($)</span>
          </div>
        </div>
      </div>
    </div>
  );
}

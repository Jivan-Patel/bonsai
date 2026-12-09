"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  Plus,
  Eye,
  Edit2,
  Trash2,
  Phone,
  Mail,
  Building,
  MapPin,
  RefreshCw
} from "lucide-react";
import api from "@/lib/api";
import { Client } from "@/types";
import { useToast } from "@/components/ToastContext";
import SearchInput from "@/components/SearchInput";
import ConfirmationDialog from "@/components/ConfirmationDialog";
import LoadingSpinner from "@/components/LoadingSpinner";
import ErrorState from "@/components/ErrorState";
import EmptyState from "@/components/EmptyState";

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [clientToDelete, setClientToDelete] = useState<Client | null>(null);
  const [deleting, setDeleting] = useState(false);

  const { addToast } = useToast();

  const fetchClients = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.clients.getAll();
      setClients(data);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to load clients";
      setError(msg);
      addToast(msg, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    api.clients
      .getAll()
      .then((data) => {
        if (cancelled) return;
        setClients(data);
        setError(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const msg = err instanceof Error ? err.message : "Failed to load clients";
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
    if (!clientToDelete) return;
    try {
      setDeleting(true);
      await api.clients.delete(clientToDelete._id);
      addToast(`Client "${clientToDelete.name}" deleted successfully`, "success");
      setClients((prev) => prev.filter((c) => c._id !== clientToDelete._id));
      setDeleteModalOpen(false);
      setClientToDelete(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to delete client";
      addToast(msg, "error");
    } finally {
      setDeleting(false);
    }
  };

  const filteredClients = clients.filter((c) => {
    const q = search.toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      (c.company && c.company.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-4 border-b border-neutral-200/80 flex items-center justify-between">
        <div>
          <h1 className="text-[22px] font-bold text-neutral-950 tracking-tight">Clients</h1>
          <p className="text-[13px] text-neutral-500 mt-1">
            Manage client relationships, contact details, and accounts.
          </p>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Find a client..."
            className="w-full sm:w-64"
          />
          <span className="text-xs text-neutral-400 font-medium hidden sm:inline">
            {filteredClients.length} of {clients.length}
          </span>
          <button
            type="button"
            onClick={fetchClients}
            title="Refresh"
            className="p-1.5 text-neutral-400 hover:text-neutral-700 rounded-md hover:bg-neutral-100 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        <Link
          href="/clients/new"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-md bg-[#22a524] hover:bg-[#1b8e1d] text-white text-[13px] font-semibold transition-colors shadow-xs self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Client
        </Link>
      </div>

      {/* Main Content */}
      {loading ? (
        <LoadingSpinner text="Loading clients..." />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchClients} />
      ) : filteredClients.length === 0 ? (
        <EmptyState
          title={search ? "No matching clients found" : "No clients added yet"}
          description={
            search
              ? "Try adjusting your search criteria."
              : "Get started by adding your first client."
          }
          actionLabel={search ? undefined : "Add Client"}
          actionHref={search ? undefined : "/clients/new"}
          icon={Users}
        />
      ) : (
        <div className="bg-white rounded-xl border border-neutral-200/80 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead>
                <tr className="border-b border-neutral-200/80 bg-neutral-50/60 text-xs font-medium text-neutral-500">
                  <th className="py-3 px-5">Client</th>
                  <th className="py-3 px-5">Company</th>
                  <th className="py-3 px-5">Phone</th>
                  <th className="py-3 px-5">Address</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {filteredClients.map((client) => (
                  <tr key={client._id} className="hover:bg-neutral-50/70 transition-colors">
                    <td className="py-3.5 px-5">
                      <Link
                        href={`/clients/${client._id}`}
                        className="font-semibold text-neutral-900 hover:text-[#22a524] block transition-colors"
                      >
                        {client.name}
                      </Link>
                      <span className="text-xs text-neutral-500 flex items-center gap-1.5 mt-0.5">
                        <Mail className="w-3 h-3 text-neutral-400" />
                        {client.email}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-xs text-neutral-600 font-medium">
                      {client.company ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-neutral-100 text-neutral-700">
                          <Building className="w-3 h-3 text-neutral-400" />
                          {client.company}
                        </span>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="py-3.5 px-5 text-xs text-neutral-600 tabular-nums">
                      <span className="flex items-center gap-1.5">
                        <Phone className="w-3 h-3 text-neutral-400" />
                        {client.phone}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-xs text-neutral-600 max-w-xs truncate">
                      <span className="flex items-center gap-1.5">
                        <MapPin className="w-3 h-3 text-neutral-400 shrink-0" />
                        <span className="truncate">{client.address}</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          href={`/clients/${client._id}`}
                          title="View Details"
                          className="p-1.5 text-neutral-400 hover:text-[#22a524] hover:bg-[#eefaf0] rounded-md transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        <Link
                          href={`/clients/${client._id}/edit`}
                          title="Edit Client"
                          className="p-1.5 text-neutral-400 hover:text-neutral-800 hover:bg-neutral-100 rounded-md transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => {
                            setClientToDelete(client);
                            setDeleteModalOpen(true);
                          }}
                          title="Delete Client"
                          className="p-1.5 text-neutral-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmationDialog
        isOpen={deleteModalOpen}
        onClose={() => {
          setDeleteModalOpen(false);
          setClientToDelete(null);
        }}
        onConfirm={handleDeleteConfirm}
        title="Delete Client"
        itemName={clientToDelete?.name}
        message="Are you sure you want to delete this client? All associated projects and payments may be affected."
        loading={deleting}
      />
    </div>
  );
}

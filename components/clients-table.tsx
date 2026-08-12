"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, type KeyboardEvent } from "react";
import type { ClientDashboardRow } from "@/types/database";

type SortKey =
  | "name"
  | "email"
  | "status"
  | "project_count"
  | "total_budget"
  | "created_at";

type SortDirection = "asc" | "desc";

type ClientsTableProps = {
  rows: ClientDashboardRow[];
};

const columns: { key: SortKey; label: string; align?: "right" }[] = [
  { key: "name", label: "Client name" },
  { key: "email", label: "Email" },
  { key: "status", label: "Status" },
  { key: "project_count", label: "Number of projects", align: "right" },
  { key: "total_budget", label: "Total projects budget", align: "right" },
  { key: "created_at", label: "Client created date" },
];

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
});

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
});

function compareValues(
  a: ClientDashboardRow,
  b: ClientDashboardRow,
  key: SortKey,
): number {
  switch (key) {
    case "name":
      return (a.name ?? "").localeCompare(b.name ?? "");
    case "email":
      return (a.email ?? "").localeCompare(b.email ?? "");
    case "status":
      return (a.status ?? "").localeCompare(b.status ?? "");
    case "project_count":
      return (a.project_count ?? 0) - (b.project_count ?? 0);
    case "total_budget":
      return (a.total_budget ?? 0) - (b.total_budget ?? 0);
    case "created_at":
      return (
        new Date(a.created_at ?? 0).getTime() -
        new Date(b.created_at ?? 0).getTime()
      );
  }
}

function formatDate(value: string | null) {
  if (!value) return "—";
  return dateFormatter.format(new Date(value));
}

function StatusBadge({ status }: { status: ClientDashboardRow["status"] }) {
  const isActive = status === "active";

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
        isActive
          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300"
          : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
      }`}
    >
      {status ?? "unknown"}
    </span>
  );
}

export function ClientsTable({ rows }: ClientsTableProps) {
  const router = useRouter();
  const [sortKey, setSortKey] = useState<SortKey>("created_at");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");

  const sortedRows = useMemo(() => {
    const next = [...rows];
    next.sort((a, b) => {
      const result = compareValues(a, b, sortKey);
      return sortDirection === "asc" ? result : -result;
    });
    return next;
  }, [rows, sortKey, sortDirection]);

  function handleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDirection((current) => (current === "asc" ? "desc" : "asc"));
      return;
    }

    setSortKey(key);
    setSortDirection("asc");
  }

  function getAriaSort(key: SortKey): "ascending" | "descending" | "none" {
    if (sortKey !== key) return "none";
    return sortDirection === "asc" ? "ascending" : "descending";
  }

  function navigateToClient(id: string | null) {
    if (id) router.push(`/clients/${id}`);
  }

  function handleRowKeyDown(e: KeyboardEvent, id: string | null) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      navigateToClient(id);
    }
  }

  if (rows.length === 0) {
    return (
      <div className="rounded-lg border border-zinc-200 bg-white px-6 py-12 text-center dark:border-zinc-800 dark:bg-zinc-950">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          No clients yet
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
      <table className="min-w-full divide-y divide-zinc-200 dark:divide-zinc-800">
        <thead className="bg-zinc-50 dark:bg-zinc-900/50">
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                aria-sort={getAriaSort(column.key)}
                className={`px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400 ${
                  column.align === "right" ? "text-right" : ""
                }`}
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSort(column.key);
                  }}
                  className={`inline-flex items-center gap-1 hover:text-zinc-900 dark:hover:text-zinc-100 ${
                    column.align === "right" ? "ml-auto" : ""
                  }`}
                >
                  {column.label}
                  {sortKey === column.key && (
                    <span aria-hidden="true">
                      {sortDirection === "asc" ? "↑" : "↓"}
                    </span>
                  )}
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
          {sortedRows.map((row) => (
            <tr
              key={row.id ?? row.name}
              tabIndex={row.id ? 0 : undefined}
              role={row.id ? "link" : undefined}
              onClick={() => navigateToClient(row.id)}
              onKeyDown={(e) => handleRowKeyDown(e, row.id)}
              className="cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-900/30"
            >
              <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                {row.name ?? "—"}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-sm text-zinc-600 dark:text-zinc-300">
                {row.email ?? "—"}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-sm">
                <StatusBadge status={row.status} />
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-right text-sm tabular-nums text-zinc-600 dark:text-zinc-300">
                {row.project_count ?? 0}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-right text-sm tabular-nums text-zinc-600 dark:text-zinc-300">
                {currencyFormatter.format(row.total_budget ?? 0)}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-sm text-zinc-600 dark:text-zinc-300">
                {formatDate(row.created_at)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

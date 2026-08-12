"use client";

import { useMemo, useState } from "react";
import type { Tables } from "@/types/database";

type ProjectRow = Tables<"projects">;

type SortKey =
  | "name"
  | "description"
  | "status"
  | "budget"
  | "start_date"
  | "created_at";

type SortDirection = "asc" | "desc";

type ProjectsTableProps = {
  rows: ProjectRow[];
};

const columns: { key: SortKey; label: string; align?: "right" }[] = [
  { key: "name", label: "Project name" },
  { key: "description", label: "Description" },
  { key: "status", label: "Status" },
  { key: "budget", label: "Budget", align: "right" },
  { key: "start_date", label: "Start date" },
  { key: "created_at", label: "Project created date" },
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

function compareValues(a: ProjectRow, b: ProjectRow, key: SortKey): number {
  switch (key) {
    case "name":
      return a.name.localeCompare(b.name);
    case "description":
      return (a.description ?? "").localeCompare(b.description ?? "");
    case "status":
      return a.status.localeCompare(b.status);
    case "budget":
      return (a.budget ?? 0) - (b.budget ?? 0);
    case "start_date":
      return (
        new Date(a.start_date ?? 0).getTime() -
        new Date(b.start_date ?? 0).getTime()
      );
    case "created_at":
      return (
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      );
  }
}

function formatDate(value: string | null) {
  if (!value) return "—";
  return dateFormatter.format(new Date(value));
}

function truncateDescription(value: string | null, maxLength = 60) {
  if (!value) return "—";
  if (value.length <= maxLength) return value;
  return `${value.slice(0, maxLength)}…`;
}

function ProjectStatusBadge({ status }: { status: ProjectRow["status"] }) {
  const isCompleted = status === "completed";

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
        isCompleted
          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300"
          : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
      }`}
    >
      {isCompleted ? "Completed" : "Not completed"}
    </span>
  );
}

export function ProjectsTable({ rows }: ProjectsTableProps) {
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

  if (rows.length === 0) {
    return (
      <div className="rounded-lg border border-zinc-200 bg-white px-6 py-12 text-center dark:border-zinc-800 dark:bg-zinc-950">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          No projects yet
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
                  onClick={() => handleSort(column.key)}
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
              key={row.id}
              className="hover:bg-zinc-50 dark:hover:bg-zinc-900/30"
            >
              <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                {row.name}
              </td>
              <td className="max-w-xs px-4 py-3 text-sm text-zinc-600 dark:text-zinc-300">
                {truncateDescription(row.description)}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-sm">
                <ProjectStatusBadge status={row.status} />
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-right text-sm tabular-nums text-zinc-600 dark:text-zinc-300">
                {row.budget != null
                  ? currencyFormatter.format(row.budget)
                  : "—"}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-sm text-zinc-600 dark:text-zinc-300">
                {formatDate(row.start_date)}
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

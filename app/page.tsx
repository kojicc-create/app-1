import Link from "next/link";
import { ClientsTable } from "@/components/clients-table";
import { getClientDashboard } from "@/lib/clients/get-client-dashboard";

export const dynamic = "force-dynamic";

export default async function Home() {
  const rows = await getClientDashboard();

  return (
    <div className="flex flex-1 flex-col bg-zinc-50 dark:bg-black">
      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              Clients
            </h1>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              Overview of all clients with project counts and total budgets.
            </p>
          </div>
          <Link
            href="/clients/new"
            className="inline-flex shrink-0 items-center justify-center rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
          >
            Add Client
          </Link>
        </div>
        <ClientsTable rows={rows} />
      </main>
    </div>
  );
}

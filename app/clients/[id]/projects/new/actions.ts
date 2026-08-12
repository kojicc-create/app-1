"use server";

import { insertProject } from "@/lib/projects/create-project";
import type { Database } from "@/types/database";
import { redirect } from "next/navigation";

export type CreateProjectFormState = {
  error?: string;
  fieldErrors?: {
    name?: string;
    status?: string;
    budget?: string;
    start_date?: string;
    end_date?: string;
  };
};

function emptyToNull(value: FormDataEntryValue | null): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
}

export async function createProjectAction(
  _prevState: CreateProjectFormState,
  formData: FormData,
): Promise<CreateProjectFormState> {
  const clientId = (formData.get("clientId") as string | null)?.trim() ?? "";
  const name = (formData.get("name") as string | null)?.trim() ?? "";
  const description = emptyToNull(formData.get("description"));
  const budgetRaw = emptyToNull(formData.get("budget"));
  const status = formData.get("status") as string | null;
  const startDate = emptyToNull(formData.get("start_date"));
  const endDate = emptyToNull(formData.get("end_date"));

  const fieldErrors: CreateProjectFormState["fieldErrors"] = {};

  if (!clientId) {
    return { error: "Client ID is missing." };
  }

  if (!name) {
    fieldErrors.name = "Name is required.";
  }

  const validStatuses: Database["public"]["Enums"]["project_status"][] = [
    "completed",
    "not_completed",
  ];

  if (
    !status ||
    !validStatuses.includes(
      status as Database["public"]["Enums"]["project_status"],
    )
  ) {
    fieldErrors.status = "Please select a valid status.";
  }

  let budget: number | null = null;
  if (budgetRaw !== null) {
    const parsed = Number.parseFloat(budgetRaw);
    if (Number.isNaN(parsed)) {
      fieldErrors.budget = "Budget must be a valid number.";
    } else {
      budget = parsed;
    }
  }

  if (startDate && endDate && endDate < startDate) {
    fieldErrors.end_date = "End date must be on or after start date.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  const { error } = await insertProject({
    client_id: clientId,
    name,
    description,
    budget,
    status: status as Database["public"]["Enums"]["project_status"],
    start_date: startDate,
    end_date: endDate,
  });

  if (error) {
    return { error };
  }

  redirect(`/clients/${clientId}`);
}

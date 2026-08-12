"use server";

import { updateClient } from "@/lib/clients/update-client";
import type { Database } from "@/types/database";
import { redirect } from "next/navigation";

export type UpdateClientFormState = {
  error?: string;
  fieldErrors?: {
    name?: string;
    email?: string;
    website?: string;
    status?: string;
  };
};

function emptyToNull(value: FormDataEntryValue | null): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
}

export async function updateClientAction(
  _prevState: UpdateClientFormState,
  formData: FormData,
): Promise<UpdateClientFormState> {
  const id = (formData.get("id") as string | null)?.trim() ?? "";
  const name = (formData.get("name") as string | null)?.trim() ?? "";
  const email = emptyToNull(formData.get("email"));
  const website = emptyToNull(formData.get("website"));
  const status = formData.get("status") as string | null;
  const notes = emptyToNull(formData.get("notes"));

  const fieldErrors: UpdateClientFormState["fieldErrors"] = {};

  if (!id) {
    return { error: "Client ID is missing." };
  }

  if (!name) {
    fieldErrors.name = "Name is required.";
  }

  const validStatuses: Database["public"]["Enums"]["client_status"][] = [
    "active",
    "inactive",
  ];

  if (
    !status ||
    !validStatuses.includes(status as Database["public"]["Enums"]["client_status"])
  ) {
    fieldErrors.status = "Please select a valid status.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  const { error } = await updateClient(id, {
    name,
    email,
    website,
    status: status as Database["public"]["Enums"]["client_status"],
    notes,
  });

  if (error) {
    return { error };
  }

  redirect(`/clients/${id}`);
}

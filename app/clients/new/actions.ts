"use server";

import { insertClient } from "@/lib/clients/create-client";
import type { Database } from "@/types/database";
import { redirect } from "next/navigation";

export type CreateClientFormState = {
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

export async function createClientAction(
  _prevState: CreateClientFormState,
  formData: FormData,
): Promise<CreateClientFormState> {
  const name = (formData.get("name") as string | null)?.trim() ?? "";
  const email = emptyToNull(formData.get("email"));
  const website = emptyToNull(formData.get("website"));
  const status = formData.get("status") as string | null;
  const notes = emptyToNull(formData.get("notes"));

  const fieldErrors: CreateClientFormState["fieldErrors"] = {};

  if (!name) {
    fieldErrors.name = "Name is required.";
  }

  const validStatuses: Database["public"]["Enums"]["client_status"][] = [
    "active",
    "inactive",
  ];

  if (!status || !validStatuses.includes(status as Database["public"]["Enums"]["client_status"])) {
    fieldErrors.status = "Please select a valid status.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  const { error } = await insertClient({
    name,
    email,
    website,
    status: status as Database["public"]["Enums"]["client_status"],
    notes,
  });

  if (error) {
    return { error };
  }

  redirect("/");
}

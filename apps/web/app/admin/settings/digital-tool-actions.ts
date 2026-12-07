"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@repo/database";
import { assertAdminSession } from "../../../lib/require-admin";

const httpUrl = z
  .string()
  .trim()
  .max(500)
  .refine((value) => /^https?:\/\//i.test(value), {
    error: "URL must start with http:// or https://",
  });

const toolSchema = z.object({
  name: z.string().trim().min(1).max(120),
  url: httpUrl,
  description: z.string().trim().max(500).optional(),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  isPublished: z.boolean(),
});

function text(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "");
}

function parseTool(formData: FormData) {
  return toolSchema.safeParse({
    name: text(formData, "name"),
    url: text(formData, "url"),
    description: text(formData, "description") || undefined,
    sortOrder: text(formData, "sortOrder") || "0",
    isPublished: formData.get("isPublished") === "on",
  });
}

function revalidateDigitalTools() {
  revalidatePath("/admin/settings");
  revalidatePath("/", "layout");
  revalidatePath("/digital-tools");
  revalidatePath("/programmes");
}

export async function createDigitalTool(formData: FormData) {
  await assertAdminSession();
  const parsed = parseTool(formData);
  if (!parsed.success) redirect("/admin/settings?error=digital");
  await prisma.digitalTool.create({
    data: {
      name: parsed.data.name,
      url: parsed.data.url,
      description: parsed.data.description ?? null,
      sortOrder: parsed.data.sortOrder,
      isPublished: parsed.data.isPublished,
    },
  });
  revalidateDigitalTools();
  redirect("/admin/settings?saved=digital#digital-tools");
}

export async function updateDigitalTool(id: string, formData: FormData) {
  await assertAdminSession();
  const parsed = parseTool(formData);
  if (!parsed.success) redirect("/admin/settings?error=digital");
  await prisma.digitalTool.update({
    where: { id },
    data: {
      name: parsed.data.name,
      url: parsed.data.url,
      description: parsed.data.description ?? null,
      sortOrder: parsed.data.sortOrder,
      isPublished: parsed.data.isPublished,
    },
  });
  revalidateDigitalTools();
  redirect("/admin/settings?saved=digital#digital-tools");
}

export async function deleteDigitalTool(id: string) {
  await assertAdminSession();
  await prisma.digitalTool.delete({ where: { id } });
  revalidateDigitalTools();
  redirect("/admin/settings?saved=digital#digital-tools");
}

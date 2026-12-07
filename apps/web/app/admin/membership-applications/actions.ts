"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@repo/database";
import { assertAdminSession } from "../../../lib/require-admin";

function refresh(id?: string) {
  revalidatePath("/admin", "layout");
  revalidatePath("/admin/membership-applications");
  if (id) revalidatePath(`/admin/membership-applications/${id}`);
}

export async function markMembershipUnread(id: string) {
  await assertAdminSession();
  await prisma.membershipApplication.update({
    where: { id },
    data: { status: "NEW" },
  });
  refresh(id);
  redirect("/admin/membership-applications?done=unread");
}

export async function archiveMembershipApplication(id: string) {
  await assertAdminSession();
  await prisma.membershipApplication.update({
    where: { id },
    data: { status: "ARCHIVED" },
  });
  refresh(id);
  redirect("/admin/membership-applications?done=archived");
}

export async function unarchiveMembershipApplication(id: string) {
  await assertAdminSession();
  await prisma.membershipApplication.update({
    where: { id },
    data: { status: "READ" },
  });
  refresh(id);
}

export async function deleteMembershipApplication(id: string) {
  await assertAdminSession();
  await prisma.membershipApplication.delete({ where: { id } });
  refresh();
  redirect("/admin/membership-applications?done=deleted");
}

export async function saveMembershipNotes(id: string, formData: FormData) {
  await assertAdminSession();
  const notes = String(formData.get("adminNotes") ?? "").trim().slice(0, 5000);
  await prisma.membershipApplication.update({
    where: { id },
    data: { adminNotes: notes || null },
  });
  refresh(id);
  redirect(`/admin/membership-applications/${id}?saved=1`);
}

export async function markAllMembershipRead() {
  await assertAdminSession();
  await prisma.membershipApplication.updateMany({
    where: { status: "NEW" },
    data: { status: "READ" },
  });
  refresh();
}

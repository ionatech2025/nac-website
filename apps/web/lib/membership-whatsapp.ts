import { membershipCategoryLabel } from "@repo/database";
import { whatsappHref } from "./site-settings";

type ApplicationShare = {
  organisationName: string;
  category: string;
  contactName: string;
  email: string;
  phone: string | null;
  message: string;
  receivedLabel: string;
};

/** Pre-filled WhatsApp body for the Membership Coordinator. */
export function membershipApplicationWhatsAppMessage(
  app: ApplicationShare,
): string {
  const lines = [
    "*NAC membership application*",
    "",
    `*Organisation:* ${app.organisationName}`,
    `*Category:* ${membershipCategoryLabel(app.category)}`,
    `*Contact:* ${app.contactName}`,
    `*Email:* ${app.email}`,
  ];
  if (app.phone?.trim()) {
    lines.push(`*Phone:* ${app.phone.trim()}`);
  }
  lines.push(
    `*Received:* ${app.receivedLabel}`,
    "",
    "*Why they want to join:*",
    app.message.trim(),
    "",
    "_Please review and follow up._",
  );
  return lines.join("\n");
}

/** Opens WhatsApp / WhatsApp Web to the coordinator with the draft message. */
export function membershipApplicationWhatsAppHref(
  coordinatorWhatsApp: string,
  app: ApplicationShare,
): string | null {
  const base = whatsappHref(coordinatorWhatsApp);
  if (!base) return null;
  const text = membershipApplicationWhatsAppMessage(app);
  const sep = base.includes("?") ? "&" : "?";
  return `${base}${sep}text=${encodeURIComponent(text)}`;
}

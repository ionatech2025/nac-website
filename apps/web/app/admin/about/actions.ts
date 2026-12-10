"use server";

import { revalidatePath } from "next/cache";
import { revalidateSite } from "../../../lib/revalidate-site";
import { redirect } from "next/navigation";
import { z } from "zod";
import { ensureAboutPage, prisma } from "@repo/database";
import { richText } from "../../../lib/rich-text";
import { assertAdminSession } from "../../../lib/require-admin";

const aboutSchema = z.object({
  title: z.string().trim().min(1).max(200),
  intro: richText(20000),
  mission: richText(20000),
  vision: richText(20000),
  whatWeDo: richText(20000),
  why: richText(20000),
});

export async function saveAboutPage(formData: FormData) {
  await assertAdminSession();
  await ensureAboutPage();
  const parsed = aboutSchema.safeParse({
    title: String(formData.get("title") ?? ""),
    intro: String(formData.get("intro") ?? ""),
    mission: String(formData.get("mission") ?? ""),
    vision: String(formData.get("vision") ?? ""),
    whatWeDo: String(formData.get("whatWeDo") ?? ""),
    why: String(formData.get("why") ?? ""),
  });
  if (!parsed.success) {
    redirect("/admin/about?error=validation");
  }

  const photoCount = await prisma.aboutPageImage.count({
    where: { aboutPageId: "about" },
  });
  if (photoCount < 1) {
    redirect("/admin/about?error=images-required");
  }

  await prisma.aboutPage.update({
    where: { id: "about" },
    data: {
      title: parsed.data.title,
      intro: parsed.data.intro,
      mission: parsed.data.mission,
      vision: parsed.data.vision,
      whatWeDo: parsed.data.whatWeDo,
      why: parsed.data.why,
    },
  });

  revalidatePath("/admin/about");
  revalidateSite();
  revalidatePath("/about");
  redirect("/admin/about?saved=1");
}

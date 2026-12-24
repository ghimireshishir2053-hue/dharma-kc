import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { adminRoute } from "@/lib/admin/handler";
import { refIdParam } from "@/lib/admin/query";
import { fail } from "@/lib/security/request";

// Always a download, never opened inside the admin portal.
export const GET = adminRoute("attachments", async (req) => {
  const file = await prisma.attachment.findUnique({ where: { refId: refIdParam(req) } });
  if (!file) return fail("not_found", 404);
  return new NextResponse(file.data, {
    headers: {
      "Content-Type": file.mime,
      "Content-Length": String(file.size),
      "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(`${file.refId} ${file.name}`).replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`)}`,
    },
  });
});

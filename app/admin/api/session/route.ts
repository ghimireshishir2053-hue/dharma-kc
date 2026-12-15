import { NextResponse } from "next/server";
import { adminRoute } from "@/lib/admin/handler";

export const GET = adminRoute("session", async (_req, admin) => NextResponse.json({ username: admin.username }));

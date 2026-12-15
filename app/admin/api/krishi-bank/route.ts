import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { adminRoute } from "@/lib/admin/handler";
import { audit } from "@/lib/admin/auth";
import { refIdParam } from "@/lib/admin/query";
import { readJson } from "@/lib/security/request";
import { Invalid, oneOf, text } from "@/lib/security/validate";

export const GET = adminRoute("krishi-bank", async () => {
  const [farmers, buyers] = await Promise.all([
    prisma.farmerListing.findMany({
      orderBy: { createdAt: "desc" },
      take: 500,
      include: { notifications: true },
    }),
    prisma.buyerRegistration.findMany({
      orderBy: { createdAt: "desc" },
      take: 500,
      include: { notifications: true },
    }),
  ]);

  return NextResponse.json({
    farmers: farmers.map((f) => ({
      id: f.id, refId: f.refId, name: f.name, phone: f.phone, palika: f.palika, ward: f.ward,
      produce: f.produce, otherProduce: f.otherProduce, qty: f.qty, price: f.price, isPublic: f.isPublic, createdAt: f.createdAt,
      notifiedCount: f.notifications.length,
      notifiedSent: f.notifications.filter((n) => n.status === "sent").length,
    })),
    buyers: buyers.map((b) => ({
      id: b.id, refId: b.refId, business: b.business, phone: b.phone, city: b.city,
      produce: b.produce, otherProduce: b.otherProduce, qty: b.qty, approved: b.approved, isPublic: b.isPublic, createdAt: b.createdAt,
      notifiedCount: b.notifications.length,
      notifiedSent: b.notifications.filter((n) => n.status === "sent").length,
    })),
  });
});

// Show or hide an entry on the public page, or approve (or pause) a buyer for
// SMS. Only approved buyers are ever sent SMS.
export const PUT = adminRoute("krishi-bank", async (req, admin) => {
  const r = await readJson(req);
  if ("res" in r) return r.res;
  const refId = text(r.body, "refId", 40);
  if ("isPublic" in r.body) {
    const { isPublic } = r.body;
    if (typeof isPublic !== "boolean") throw new Invalid("isPublic");
    const type = oneOf(r.body, "type", ["farmer", "buyer"] as const);
    if (type === "farmer") await prisma.farmerListing.update({ where: { refId }, data: { isPublic } });
    else await prisma.buyerRegistration.update({ where: { refId }, data: { isPublic } });
    await audit(admin, `krishi-bank.${isPublic ? "show" : "hide"}-${type}`, refId);
    return NextResponse.json({ success: true });
  }
  if (typeof r.body.approved !== "boolean") throw new Invalid("approved");
  await prisma.buyerRegistration.update({ where: { refId }, data: { approved: r.body.approved } });
  await audit(admin, r.body.approved ? "krishi-bank.approve-buyer" : "krishi-bank.pause-buyer", refId);
  return NextResponse.json({ success: true });
});

export const DELETE = adminRoute("krishi-bank", async (req, admin) => {
  const refId = refIdParam(req);
  const type = req.nextUrl.searchParams.get("type");
  if (type === "farmer") {
    await prisma.$transaction([
      prisma.notification.deleteMany({ where: { farmerListing: { refId } } }),
      prisma.farmerListing.delete({ where: { refId } }),
    ]);
  } else if (type === "buyer") {
    await prisma.$transaction([
      prisma.notification.deleteMany({ where: { buyer: { refId } } }),
      prisma.buyerRegistration.delete({ where: { refId } }),
    ]);
  } else throw new Invalid("type");
  await audit(admin, `krishi-bank.delete-${type}`, refId);
  return NextResponse.json({ success: true });
});

import { after, NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { olderThan } from "@/lib/admin/query";
import { genRefId } from "@/lib/refId";
import { isSmsConfigured, sendSms, smsDailyCap } from "@/lib/sms";
import { PRODUCE_TYPES } from "@/content/produceTypes";
import { MUNICIPALITIES } from "@/content/municipalities";
import { fail, logError, readPublicForm } from "@/lib/security/request";
import { clientIp, hit } from "@/lib/security/rateLimit";
import { Invalid, nepaliMobile, oneOf, palikaWard, publicText, smsText } from "@/lib/security/validate";

const PRODUCE_IDS = PRODUCE_TYPES.map((p) => p.id);
const DAY = 24 * 60 * 60 * 1000;
const MAX_BUYERS_PER_LISTING = 50;
const LIST_SIZE = 9;

// The public list of sellers or buyers, newest first. Reference IDs are left
// out: they belong to the person who submitted the entry.
export async function GET(req: NextRequest) {
  // Slows down bulk copying of phone numbers without getting in a visitor's way.
  const wait = hit(`krishi-list:${clientIp(req)}`, 60, 60 * 1000);
  if (wait) return fail("rate_limited", 429, { "Retry-After": String(wait) });
  try {
    const q = Object.fromEntries(req.nextUrl.searchParams);
    const role = oneOf(q, "role", ["farmer", "buyer"] as const);
    const query = {
      where: { isPublic: true, ...(q.produce ? { produce: oneOf(q, "produce", PRODUCE_IDS) } : {}), ...olderThan(req) },
      orderBy: { createdAt: "desc" as const },
      take: LIST_SIZE + 1,
    };
    const common = { id: true, phone: true, produce: true, otherProduce: true, qty: true, createdAt: true };
    const rows = role === "farmer"
      ? await prisma.farmerListing.findMany({ ...query, select: { ...common, name: true, palika: true, ward: true, price: true } })
      : (await prisma.buyerRegistration.findMany({ ...query, select: { ...common, business: true, city: true } }))
          .map(({ business, ...b }) => ({ ...b, name: business }));
    const listings = rows.slice(0, LIST_SIZE);
    return NextResponse.json(
      { listings, next: rows.length > LIST_SIZE ? listings[LIST_SIZE - 1].createdAt : null },
      { headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } }
    );
  } catch (err) {
    if (err instanceof Invalid) return fail(err.message, 400);
    logError("krishi-bank/list", err);
    return fail("server_error", 503);
  }
}

// Runs after the response is sent, so a slow gateway never holds up the form.
async function notifyBuyers(listingId: string, buyers: { id: string; phone: string }[], message: string) {
  for (const buyer of buyers) {
    try {
      const sentToday = await prisma.notification.count({
        where: { status: "sent", createdAt: { gte: new Date(Date.now() - DAY) } },
      });
      const result = sentToday >= smsDailyCap() ? { ok: false, detail: "daily_cap" } : await sendSms(buyer.phone, message);
      await prisma.notification.create({
        data: { farmerListingId: listingId, buyerId: buyer.id, status: result.ok ? "sent" : "failed", detail: result.detail },
      });
    } catch (err) {
      logError("krishi-bank/notify", err);
    }
  }
}

export async function POST(req: Request) {
  const r = await readPublicForm(req, "krishi-bank");
  if ("res" in r) return r.res;
  const b = r.body;

  try {
    const role = oneOf(b, "role", ["farmer", "buyer"] as const);
    // Everything below is published, so the sender must have agreed to that.
    if (b.consent !== true) throw new Invalid("consent");
    const phone = nepaliMobile(b);
    const produce = oneOf(b, "produce", PRODUCE_IDS);
    const otherProduce = produce === "other" ? smsText(b, "otherProduce") : null;
    const qty = smsText(b, "qty");
    const refId = genRefId("KB");

    if (role === "buyer") {
      const data = { business: publicText(b, "business", 120), city: publicText(b, "city", 80), otherProduce, qty, isPublic: true };
      // One entry per phone and produce (a second would mean duplicate texts).
      // It is not overwritten: numbers are public, so anyone could send this.
      try {
        await prisma.buyerRegistration.create({ data: { refId, phone, produce, ...data } });
      } catch (err) {
        if ((err as { code?: string })?.code === "P2002") return fail("already_listed", 409);
        throw err;
      }
      return NextResponse.json({ id: refId });
    }

    const { palika, ward } = palikaWard(b);
    const price = b.price ? smsText(b, "price") : null;
    const name = publicText(b, "name", 100);
    // One phone number can only trigger a few rounds of SMS a day.
    if (hit(`farmer:${phone}`, 5, DAY)) return fail("rate_limited", 429);

    const listing = await prisma.farmerListing.create({
      data: { refId, name, phone, palika, ward, produce, otherProduce, qty, price, isPublic: true },
    });

    const buyers = isSmsConfigured()
      ? await prisma.buyerRegistration.findMany({
          where: { produce, approved: true, phone: { not: phone } },
          select: { id: true, phone: true },
          orderBy: { createdAt: "asc" },
          take: MAX_BUYERS_PER_LISTING,
        })
      : [];
    if (buyers.length) {
      const what = otherProduce ?? PRODUCE_TYPES.find((p) => p.id === produce)!.ne;
      const where = MUNICIPALITIES.find((m) => m.id === palika)!.ne;
      const message = `[कृषि बैंक] ${qty} ${what} लमजुङमा उपलब्ध (${where}-${ward})। मूल्य: ${price ?? "मोलमोलाइ योग्य"}। किसानलाई सम्पर्क: ${phone}`;
      after(() => notifyBuyers(listing.id, buyers, message));
    }
    return NextResponse.json({ id: refId, notified: buyers.length });
  } catch (err) {
    if (err instanceof Invalid) return fail(err.message, 400);
    logError("krishi-bank", err);
    return fail("server_error", 503);
  }
}

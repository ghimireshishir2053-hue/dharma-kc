import { after, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { genRefId } from "@/lib/refId";
import { isSmsConfigured, sendSms, smsDailyCap } from "@/lib/sms";
import { PRODUCE_TYPES } from "@/content/produceTypes";
import { MUNICIPALITIES } from "@/content/municipalities";
import { fail, logError, readPublicForm } from "@/lib/security/request";
import { hit } from "@/lib/security/rateLimit";
import { Invalid, nepaliMobile, oneOf, palikaWard, smsText, text } from "@/lib/security/validate";

const PRODUCE_IDS = PRODUCE_TYPES.map((p) => p.id);
const DAY = 24 * 60 * 60 * 1000;
const MAX_BUYERS_PER_LISTING = 50;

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
    const phone = nepaliMobile(b);
    const produce = oneOf(b, "produce", PRODUCE_IDS);
    const otherProduce = produce === "other" ? smsText(b, "otherProduce") : null;
    const qty = smsText(b, "qty");
    const refId = genRefId("KB");

    if (role === "buyer") {
      const data = { business: text(b, "business", 120), city: text(b, "city", 80), otherProduce, qty };
      // Re-submitting the same phone and produce does not create a second
      // registration (which would mean duplicate texts), and the reply is the
      // same either way so it does not reveal who is registered.
      await prisma.buyerRegistration
        .create({ data: { refId, phone, produce, ...data } })
        .catch((err) => {
          if (err?.code !== "P2002") throw err;
        });
      return NextResponse.json({ id: refId });
    }

    const { palika, ward } = palikaWard(b);
    const price = b.price ? smsText(b, "price") : null;
    const name = text(b, "name", 100);
    // One phone number can only trigger a few rounds of SMS a day.
    if (hit(`farmer:${phone}`, 5, DAY)) return fail("rate_limited", 429);

    const listing = await prisma.farmerListing.create({
      data: { refId, name, phone, palika, ward, produce, otherProduce, qty, price },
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

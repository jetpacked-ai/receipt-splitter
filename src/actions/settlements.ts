"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireDbUser } from "@/lib/auth";
import { getStripe } from "@/lib/stripe";
import { inngest } from "@/lib/inngest/client";
import { Prisma } from "@/generated/prisma/client";

export async function createSettlementCheckout({
  groupId,
  toUserId,
  amount,
}: {
  groupId: string;
  toUserId: string;
  amount: number;
}) {
  const user = await requireDbUser();

  const toUser = await prisma.user.findUnique({ where: { id: toUserId } });
  if (!toUser) throw new Error("Recipient not found");
  if (toUserId === user.id) throw new Error("Cannot pay yourself");

  const settlement = await prisma.settlement.create({
    data: {
      amount: new Prisma.Decimal(amount),
      fromUserId: user.id,
      toUserId,
      status: "pending",
    },
  });

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  const session = await getStripe().checkout.sessions.create({
    mode: "payment",
    payment_method_types: ["card"],
    line_items: [
      {
        price_data: {
          currency: "usd",
          product_data: {
            name: `VibeSplit settlement to ${toUser.name ?? toUser.email}`,
            description: `Group balance payment`,
          },
          unit_amount: Math.round(amount * 100),
        },
        quantity: 1,
      },
    ],
    metadata: {
      settlementId: settlement.id,
      groupId,
      fromUserId: user.id,
      toUserId,
    },
    success_url: `${baseUrl}/groups/${groupId}?settled=1`,
    cancel_url: `${baseUrl}/groups/${groupId}?cancelled=1`,
  });

  await prisma.settlement.update({
    where: { id: settlement.id },
    data: { stripeSessionId: session.id },
  });

  return { url: session.url };
}

export async function requestEmailSummary(groupId: string) {
  const user = await requireDbUser();

  await inngest.send({
    name: "group/email-summary.requested",
    data: { groupId, email: user.email },
  });

  return { queued: true };
}

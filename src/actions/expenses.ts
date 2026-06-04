"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireDbUser } from "@/lib/auth";
import { Prisma } from "@/generated/prisma/client";

type SplitInput = { userId: string; amount: number };

export async function createExpense({
  groupId,
  title,
  description,
  amount,
  paidById,
  splitType,
  splits,
  date,
  receiptId,
}: {
  groupId: string;
  title: string;
  description?: string;
  amount: number;
  paidById: string;
  splitType: "equal" | "custom";
  splits?: SplitInput[];
  date?: string;
  receiptId?: string;
}) {
  const user = await requireDbUser();

  const membership = await prisma.member.findUnique({
    where: { userId_groupId: { userId: user.id, groupId } },
  });
  if (!membership) throw new Error("Not a member of this group");

  const members = await prisma.member.findMany({
    where: { groupId },
    select: { userId: true },
  });

  let finalSplits: SplitInput[];

  if (splitType === "equal") {
    const perPerson = Math.round((amount / members.length) * 100) / 100;
    let remainder = amount - perPerson * members.length;
    finalSplits = members.map((m, i) => ({
      userId: m.userId,
      amount: perPerson + (i === 0 ? remainder : 0),
    }));
  } else if (splits?.length) {
    const total = splits.reduce((s, x) => s + x.amount, 0);
    if (Math.abs(total - amount) > 0.02) {
      throw new Error("Split amounts must equal the expense total");
    }
    finalSplits = splits;
  } else {
    throw new Error("Custom splits required");
  }

  const expense = await prisma.expense.create({
    data: {
      groupId,
      title,
      description,
      amount: new Prisma.Decimal(amount),
      paidById,
      splitType,
      date: date ? new Date(date) : new Date(),
      receiptId,
      splits: {
        create: finalSplits.map((s) => ({
          userId: s.userId,
          amount: new Prisma.Decimal(s.amount),
        })),
      },
    },
    include: { splits: true },
  });

  revalidatePath(`/groups/${groupId}`);
  return expense;
}

export async function createExpenseFromReceipt({
  groupId,
  receiptId,
  title,
  paidById,
  memberIds,
}: {
  groupId: string;
  receiptId: string;
  title?: string;
  paidById: string;
  memberIds?: string[];
}) {
  const receipt = await prisma.receiptScan.findUnique({
    where: { id: receiptId },
  });
  if (!receipt || receipt.status !== "completed" || !receipt.rawData) {
    throw new Error("Receipt not ready");
  }

  const data = receipt.rawData as {
    merchant?: string;
    total: number;
    items?: { name: string; amount: number }[];
  };

  const expenseTitle =
    title ?? data.merchant ?? `Receipt ${new Date().toLocaleDateString()}`;

  const members = await prisma.member.findMany({
    where: {
      groupId,
      ...(memberIds?.length ? { userId: { in: memberIds } } : {}),
    },
  });

  const participantIds = memberIds?.length
    ? memberIds
    : members.map((m) => m.userId);

  const perPerson =
    Math.round((data.total / participantIds.length) * 100) / 100;
  let remainder = data.total - perPerson * participantIds.length;

  return createExpense({
    groupId,
    title: expenseTitle,
    description: data.items?.map((i) => `${i.name}: $${i.amount}`).join(", "),
    amount: data.total,
    paidById,
    splitType: "equal",
    splits: participantIds.map((userId, i) => ({
      userId,
      amount: perPerson + (i === 0 ? remainder : 0),
    })),
    receiptId,
  });
}

export async function markExpenseSettled(expenseId: string) {
  const user = await requireDbUser();
  const expense = await prisma.expense.findUnique({
    where: { id: expenseId },
    include: { group: { include: { members: true } } },
  });
  if (!expense) throw new Error("Expense not found");

  const isMember = expense.group.members.some((m) => m.userId === user.id);
  if (!isMember) throw new Error("Unauthorized");

  await prisma.expense.update({
    where: { id: expenseId },
    data: { settled: true },
  });

  revalidatePath(`/groups/${expense.groupId}`);
}

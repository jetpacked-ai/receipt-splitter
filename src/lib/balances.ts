import { prisma } from "@/lib/prisma";

export type MemberBalance = {
  userId: string;
  name: string;
  email: string;
  paid: number;
  owed: number;
  net: number;
};

export type BalanceEdge = {
  fromUserId: string;
  fromName: string;
  toUserId: string;
  toName: string;
  amount: number;
};

export async function getGroupBalances(groupId: string): Promise<{
  members: MemberBalance[];
  settlements: BalanceEdge[];
  totalSpent: number;
}> {
  const group = await prisma.group.findUnique({
    where: { id: groupId },
    include: {
      members: { include: { user: true } },
      expenses: {
        where: { settled: false },
        include: { splits: true, paidBy: true },
      },
    },
  });

  if (!group) {
    return { members: [], settlements: [], totalSpent: 0 };
  }

  const memberMap = new Map<string, MemberBalance>();
  for (const m of group.members) {
    memberMap.set(m.userId, {
      userId: m.userId,
      name: m.user.name ?? m.user.email,
      email: m.user.email,
      paid: 0,
      owed: 0,
      net: 0,
    });
  }

  let totalSpent = 0;
  for (const expense of group.expenses) {
    const amount = Number(expense.amount);
    totalSpent += amount;

    const payer = memberMap.get(expense.paidById);
    if (payer) payer.paid += amount;

    for (const split of expense.splits) {
      const splitAmount = Number(split.amount);
      const member = memberMap.get(split.userId);
      if (member) member.owed += splitAmount;
    }
  }

  const members = Array.from(memberMap.values()).map((m) => ({
    ...m,
    net: m.paid - m.owed,
  }));

  const settlements = simplifyDebts(members);
  return { members, settlements, totalSpent };
}

function simplifyDebts(members: MemberBalance[]): BalanceEdge[] {
  const creditors = members
    .filter((m) => m.net > 0.01)
    .map((m) => ({ ...m, net: m.net }))
    .sort((a, b) => b.net - a.net);
  const debtors = members
    .filter((m) => m.net < -0.01)
    .map((m) => ({ ...m, net: -m.net }))
    .sort((a, b) => b.net - a.net);

  const edges: BalanceEdge[] = [];
  let i = 0;
  let j = 0;

  while (i < creditors.length && j < debtors.length) {
    const amount = Math.min(creditors[i].net, debtors[j].net);
    if (amount > 0.01) {
      edges.push({
        fromUserId: debtors[j].userId,
        fromName: debtors[j].name,
        toUserId: creditors[i].userId,
        toName: creditors[i].name,
        amount: Math.round(amount * 100) / 100,
      });
    }
    creditors[i].net -= amount;
    debtors[j].net -= amount;
    if (creditors[i].net < 0.01) i++;
    if (debtors[j].net < 0.01) j++;
  }

  return edges;
}

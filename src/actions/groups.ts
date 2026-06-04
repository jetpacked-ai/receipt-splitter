"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireDbUser } from "@/lib/auth";

export async function createGroup(formData: FormData) {
  const user = await requireDbUser();
  const name = (formData.get("name") as string)?.trim();
  const description = (formData.get("description") as string)?.trim() || null;

  if (!name) throw new Error("Group name is required");

  const group = await prisma.group.create({
    data: {
      name,
      description,
      members: { create: { userId: user.id, role: "admin" } },
    },
  });

  revalidatePath("/dashboard");
  redirect(`/groups/${group.id}`);
}

export async function joinGroupByCode(inviteCode: string) {
  const user = await requireDbUser();

  const group = await prisma.group.findUnique({ where: { inviteCode } });
  if (!group) throw new Error("Invalid invite link");

  await prisma.member.upsert({
    where: { userId_groupId: { userId: user.id, groupId: group.id } },
    update: {},
    create: { userId: user.id, groupId: group.id },
  });

  revalidatePath("/dashboard");
  redirect(`/groups/${group.id}`);
}

export async function joinGroupFormAction(formData: FormData) {
  const code = formData.get("code") as string;
  if (!code) throw new Error("Missing invite code");
  return joinGroupByCode(code);
}

export async function getUserGroups() {
  const user = await requireDbUser();

  return prisma.group.findMany({
    where: { members: { some: { userId: user.id } } },
    include: {
      members: { include: { user: true } },
      _count: { select: { expenses: true } },
    },
    orderBy: { updatedAt: "desc" },
  });
}

export async function getGroup(groupId: string) {
  const user = await requireDbUser();

  const membership = await prisma.member.findUnique({
    where: { userId_groupId: { userId: user.id, groupId } },
  });
  if (!membership) throw new Error("Not a member of this group");

  return prisma.group.findUnique({
    where: { id: groupId },
    include: {
      members: { include: { user: true } },
      expenses: {
        include: {
          paidBy: true,
          splits: { include: { user: true } },
          receipt: true,
        },
        orderBy: { date: "desc" },
      },
      receipts: { orderBy: { createdAt: "desc" }, take: 10 },
    },
  });
}

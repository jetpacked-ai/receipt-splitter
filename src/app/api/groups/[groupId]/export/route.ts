import { NextResponse } from "next/server";
import { getOrCreateDbUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { expensesToCsv } from "@/lib/csv";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ groupId: string }> }
) {
  const { groupId } = await params;
  const user = await getOrCreateDbUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const membership = await prisma.member.findUnique({
    where: { userId_groupId: { userId: user.id, groupId } },
  });
  if (!membership) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const group = await prisma.group.findUnique({ where: { id: groupId } });
  const expenses = await prisma.expense.findMany({
    where: { groupId },
    include: { paidBy: true, splits: { include: { user: true } } },
    orderBy: { date: "desc" },
  });

  const csv = expensesToCsv(expenses);
  const filename = `${group?.name ?? "group"}-expenses.csv`.replace(/\s+/g, "-");

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}

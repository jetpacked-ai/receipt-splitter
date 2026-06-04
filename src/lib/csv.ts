import type { Expense, ExpenseSplit, User } from "@/generated/prisma/client";

type ExpenseWithRelations = Expense & {
  paidBy: User;
  splits: (ExpenseSplit & { user: User })[];
};

export function expensesToCsv(expenses: ExpenseWithRelations[]): string {
  const headers = [
    "Date",
    "Title",
    "Amount",
    "Currency",
    "Paid By",
    "Split Type",
    "Settled",
    "Splits",
  ];

  const rows = expenses.map((e) => {
    const splitsStr = e.splits
      .map((s) => `${s.user.name ?? s.user.email}: ${Number(s.amount).toFixed(2)}`)
      .join("; ");

    return [
      new Date(e.date).toISOString().split("T")[0],
      escapeCsv(e.title),
      Number(e.amount).toFixed(2),
      e.currency,
      escapeCsv(e.paidBy.name ?? e.paidBy.email),
      e.splitType,
      e.settled ? "yes" : "no",
      escapeCsv(splitsStr),
    ].join(",");
  });

  return [headers.join(","), ...rows].join("\n");
}

function escapeCsv(value: string): string {
  if (value.includes(",") || value.includes('"') || value.includes("\n")) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

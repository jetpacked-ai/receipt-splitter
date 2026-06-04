import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getGroup } from "@/actions/groups";
import { getGroupBalances } from "@/lib/balances";
import { getOrCreateDbUser } from "@/lib/auth";
import { formatCurrency } from "@/lib/utils";
import { ReceiptScanner } from "@/components/receipt-scanner";
import { AddExpenseForm } from "@/components/add-expense-form";
import { GroupActions } from "@/components/group-actions";
import { SettleButton } from "@/components/settle-button";
import { markExpenseSettled } from "@/actions/expenses";

export default async function GroupPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ settled?: string }>;
}) {
  const { id } = await params;
  const { settled } = await searchParams;
  const user = await getOrCreateDbUser();
  if (!user) notFound();

  let group;
  try {
    group = await getGroup(id);
  } catch {
    notFound();
  }
  if (!group) notFound();

  const { members: balances, settlements, totalSpent } = await getGroupBalances(id);

  const memberOptions = group.members.map((m) => ({
    userId: m.user.id,
    name: m.user.name ?? m.user.email,
  }));

  const currentMemberBalance = balances.find((b) => b.userId === user.id);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <Button variant="ghost" size="sm" asChild className="mb-4">
        <Link href="/dashboard">
          <ArrowLeft className="h-4 w-4" />
          Dashboard
        </Link>
      </Button>

      {settled === "1" && (
        <div className="mb-4 rounded-lg bg-emerald-50 p-4 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300">
          Payment successful! Your balance has been updated.
        </div>
      )}

      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">{group.name}</h1>
          {group.description && (
            <p className="mt-1 text-zinc-500">{group.description}</p>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            {group.members.map((m) => (
              <div
                key={m.id}
                className="flex items-center gap-2 rounded-full bg-zinc-100 px-3 py-1 text-sm dark:bg-zinc-800"
              >
                <Avatar className="h-6 w-6">
                  <AvatarImage src={m.user.avatarUrl ?? undefined} />
                  <AvatarFallback className="text-xs">
                    {(m.user.name ?? m.user.email)[0]?.toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                {m.user.name ?? m.user.email.split("@")[0]}
              </div>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <AddExpenseForm
            groupId={id}
            members={memberOptions}
            currentUserId={user.id}
          />
          <GroupActions groupId={id} inviteCode={group.inviteCode} />
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <ReceiptScanner
            groupId={id}
            currentUserId={user.id}
            members={memberOptions.map((m) => ({ id: m.userId, name: m.name }))}
          />

          <Card>
            <CardHeader>
              <CardTitle>Expense history</CardTitle>
              <CardDescription>
                {group.expenses.length} expense{group.expenses.length !== 1 ? "s" : ""}{" "}
                recorded
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {group.expenses.length === 0 ? (
                <p className="py-8 text-center text-zinc-500">
                  No expenses yet. Add one manually or scan a receipt!
                </p>
              ) : (
                group.expenses.map((expense) => (
                  <div
                    key={expense.id}
                    className="flex flex-col gap-2 rounded-xl border border-zinc-100 p-4 dark:border-zinc-800 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium">{expense.title}</p>
                        {expense.receipt && (
                          <Badge variant="default">AI scanned</Badge>
                        )}
                        {expense.settled && (
                          <Badge variant="success">Settled</Badge>
                        )}
                      </div>
                      <p className="text-sm text-zinc-500">
                        Paid by {expense.paidBy.name ?? expense.paidBy.email} ·{" "}
                        {new Date(expense.date).toLocaleDateString()} ·{" "}
                        {expense.splitType} split
                      </p>
                      {expense.description && (
                        <p className="mt-1 text-xs text-zinc-400 line-clamp-1">
                          {expense.description}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-lg font-semibold">
                        {formatCurrency(Number(expense.amount))}
                      </span>
                      {!expense.settled && (
                        <form action={markExpenseSettled.bind(null, expense.id)}>
                          <Button type="submit" variant="ghost" size="sm">
                            Mark settled
                          </Button>
                        </form>
                      )}
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="bg-gradient-to-br from-violet-600 to-fuchsia-600 text-white border-0">
            <CardContent className="p-6">
              <p className="text-violet-100 text-sm">Total group spending</p>
              <p className="text-3xl font-bold mt-1">{formatCurrency(totalSpent)}</p>
              {currentMemberBalance && (
                <p className="mt-4 text-sm text-violet-100">
                  Your net:{" "}
                  <span className="font-semibold text-white">
                    {currentMemberBalance.net >= 0 ? "+" : ""}
                    {formatCurrency(currentMemberBalance.net)}
                  </span>
                  {currentMemberBalance.net > 0
                    ? " (you are owed)"
                    : currentMemberBalance.net < 0
                      ? " (you owe)"
                      : " (all square)"}
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Balances</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {balances.map((m) => (
                <div key={m.userId} className="flex items-center justify-between text-sm">
                  <span className="truncate font-medium">{m.name}</span>
                  <div className="flex items-center gap-1">
                    {m.net > 0.01 ? (
                      <TrendingUp className="h-4 w-4 text-emerald-500" />
                    ) : m.net < -0.01 ? (
                      <TrendingDown className="h-4 w-4 text-red-500" />
                    ) : (
                      <Minus className="h-4 w-4 text-zinc-400" />
                    )}
                    <span
                      className={
                        m.net > 0
                          ? "text-emerald-600 font-medium"
                          : m.net < 0
                            ? "text-red-600 font-medium"
                            : "text-zinc-500"
                      }
                    >
                      {m.net >= 0 ? "+" : ""}
                      {formatCurrency(m.net)}
                    </span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Settle up</CardTitle>
              <CardDescription>Pay what you owe via Stripe</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {settlements.length === 0 ? (
                <p className="text-sm text-zinc-500 text-center py-4">
                  Everyone is settled up! 🎉
                </p>
              ) : (
                settlements
                  .filter((s) => s.fromUserId === user.id)
                  .map((s) => (
                    <div
                      key={`${s.fromUserId}-${s.toUserId}`}
                      className="flex flex-col gap-2 rounded-lg bg-zinc-50 p-3 dark:bg-zinc-800/50"
                    >
                      <p className="text-sm">
                        You owe <strong>{s.toName}</strong>
                      </p>
                      <SettleButton
                        groupId={id}
                        toUserId={s.toUserId}
                        toName={s.toName}
                        amount={s.amount}
                      />
                    </div>
                  ))
              )}
              {settlements.filter((s) => s.fromUserId !== user.id).length > 0 && (
                <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800">
                  <p className="text-xs text-zinc-500 mb-2">Others owe:</p>
                  {settlements
                    .filter((s) => s.fromUserId !== user.id)
                    .map((s) => (
                      <p key={`${s.fromUserId}-${s.toUserId}`} className="text-sm text-zinc-600">
                        {s.fromName} → {s.toName}: {formatCurrency(s.amount)}
                      </p>
                    ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

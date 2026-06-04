import { Resend } from "resend";
import { formatCurrency } from "@/lib/utils";
import type { MemberBalance, BalanceEdge } from "@/lib/balances";

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

export async function sendGroupSummaryEmail({
  to,
  groupName,
  members,
  settlements,
  totalSpent,
}: {
  to: string;
  groupName: string;
  members: MemberBalance[];
  settlements: BalanceEdge[];
  totalSpent: number;
}) {
  if (!resend) {
    console.warn("Resend not configured, skipping email");
    return;
  }

  const memberRows = members
    .map(
      (m) =>
        `<tr><td>${m.name}</td><td>${formatCurrency(m.paid)}</td><td>${formatCurrency(m.owed)}</td><td><strong>${formatCurrency(m.net)}</strong></td></tr>`
    )
    .join("");

  const settlementRows = settlements.length
    ? settlements
        .map(
          (s) =>
            `<li><strong>${s.fromName}</strong> owes <strong>${s.toName}</strong> ${formatCurrency(s.amount)}</li>`
        )
        .join("")
    : "<li>Everyone is settled up! 🎉</li>";

  await resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL ?? "VibeSplit <onboarding@resend.dev>",
    to,
    subject: `${groupName} — VibeSplit summary`,
    html: `
      <div style="font-family: system-ui, sans-serif; max-width: 560px; margin: 0 auto;">
        <h1 style="color: #7c3aed;">VibeSplit</h1>
        <h2>${groupName}</h2>
        <p>Total group spending: <strong>${formatCurrency(totalSpent)}</strong></p>
        <h3>Balances</h3>
        <table style="width:100%; border-collapse: collapse;">
          <thead><tr style="background:#f3f4f6;"><th align="left">Member</th><th>Paid</th><th>Owed</th><th>Net</th></tr></thead>
          <tbody>${memberRows}</tbody>
        </table>
        <h3>Who owes whom</h3>
        <ul>${settlementRows}</ul>
        <p style="color:#6b7280; font-size: 14px;">Sent from VibeSplit — split expenses without the awkward math.</p>
      </div>
    `,
  });
}

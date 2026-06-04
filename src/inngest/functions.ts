import { inngest } from "@/lib/inngest/client";
import { prisma } from "@/lib/prisma";
import { analyzeReceiptImage } from "@/lib/openai";
import { sendGroupSummaryEmail } from "@/lib/resend";
import { getGroupBalances } from "@/lib/balances";

export const processReceiptScan = inngest.createFunction(
  {
    id: "process-receipt-scan",
    retries: 2,
    triggers: [{ event: "receipt/scan.requested" }],
  },
  async ({ event }) => {
    const { receiptId, imageBase64, mimeType } = event.data as {
      receiptId: string;
      imageBase64: string;
      mimeType: string;
    };

    await prisma.receiptScan.update({
      where: { id: receiptId },
      data: { status: "processing" },
    });

    try {
      const data = await analyzeReceiptImage(imageBase64, mimeType);
      await prisma.receiptScan.update({
        where: { id: receiptId },
        data: { status: "completed", rawData: data },
      });
      return { success: true, data };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      await prisma.receiptScan.update({
        where: { id: receiptId },
        data: { status: "failed", error: message },
      });
      throw error;
    }
  }
);

export const sendGroupEmailSummary = inngest.createFunction(
  {
    id: "send-group-email-summary",
    triggers: [{ event: "group/email-summary.requested" }],
  },
  async ({ event }) => {
    const { groupId, email } = event.data as { groupId: string; email: string };

    const group = await prisma.group.findUnique({ where: { id: groupId } });
    if (!group) return { skipped: true };

    const { members, settlements, totalSpent } = await getGroupBalances(groupId);

    await sendGroupSummaryEmail({
      to: email,
      groupName: group.name,
      members,
      settlements,
      totalSpent,
    });

    return { sent: true };
  }
);

export const inngestFunctions = [processReceiptScan, sendGroupEmailSummary];

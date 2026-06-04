import { NextResponse } from "next/server";
import { getOrCreateDbUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { inngest } from "@/lib/inngest/client";

export async function POST(request: Request) {
  const user = await getOrCreateDbUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file") as File | null;
  const groupId = formData.get("groupId") as string | null;

  if (!file || !groupId) {
    return NextResponse.json({ error: "Missing file or groupId" }, { status: 400 });
  }

  const membership = await prisma.member.findUnique({
    where: { userId_groupId: { userId: user.id, groupId } },
  });
  if (!membership) {
    return NextResponse.json({ error: "Not a group member" }, { status: 403 });
  }

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);
  const imageBase64 = buffer.toString("base64");
  const mimeType = file.type || "image/jpeg";

  const receipt = await prisma.receiptScan.create({
    data: {
      groupId,
      imageUrl: `data:${mimeType};base64,${imageBase64.slice(0, 100)}...`,
      status: "pending",
    },
  });

  await inngest.send({
    name: "receipt/scan.requested",
    data: { receiptId: receipt.id, imageBase64, mimeType },
  });

  return NextResponse.json({ receiptId: receipt.id, status: "pending" });
}

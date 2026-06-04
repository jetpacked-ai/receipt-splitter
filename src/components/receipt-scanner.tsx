"use client";

import { useCallback, useEffect, useState } from "react";
import { Camera, Loader2, Sparkles, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { createExpenseFromReceipt } from "@/actions/expenses";
import { formatCurrency } from "@/lib/utils";
import { useRouter } from "next/navigation";

type ReceiptData = {
  merchant?: string;
  total: number;
  items?: { name: string; amount: number }[];
  currency?: string;
};

export function ReceiptScanner({
  groupId,
  currentUserId,
  members,
}: {
  groupId: string;
  currentUserId: string;
  members: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [uploading, setUploading] = useState(false);
  const [receiptId, setReceiptId] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [receiptData, setReceiptData] = useState<ReceiptData | null>(null);
  const [creating, setCreating] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);

  const pollStatus = useCallback(async (id: string) => {
    const res = await fetch(`/api/receipts/${id}`);
    if (!res.ok) return null;
    return res.json();
  }, []);

  useEffect(() => {
    if (!receiptId || status === "completed" || status === "failed") return;

    const interval = setInterval(async () => {
      const data = await pollStatus(receiptId);
      if (!data) return;
      setStatus(data.status);
      if (data.status === "completed" && data.rawData) {
        setReceiptData(data.rawData as ReceiptData);
        clearInterval(interval);
      }
      if (data.status === "failed") {
        clearInterval(interval);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [receiptId, status, pollStatus]);

  async function handleFile(file: File) {
    setUploading(true);
    setReceiptData(null);
    setStatus("pending");

    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target?.result as string);
    reader.readAsDataURL(file);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("groupId", groupId);

    try {
      const res = await fetch("/api/upload/receipt", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Upload failed");
      setReceiptId(json.receiptId);
      setStatus("pending");
    } catch (err) {
      setStatus("failed");
      console.error(err);
    } finally {
      setUploading(false);
    }
  }

  async function confirmExpense() {
    if (!receiptId) return;
    setCreating(true);
    try {
      await createExpenseFromReceipt({
        groupId,
        receiptId,
        paidById: currentUserId,
      });
      router.refresh();
      setReceiptId(null);
      setReceiptData(null);
      setPreview(null);
      setStatus(null);
    } finally {
      setCreating(false);
    }
  }

  return (
    <Card className="overflow-hidden border-violet-200/50 bg-gradient-to-br from-violet-50/50 to-fuchsia-50/30 dark:from-violet-950/20 dark:to-fuchsia-950/10">
      <CardContent className="p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-violet-600" />
          <h3 className="font-semibold">AI Receipt Scan</h3>
          <Badge variant="default">Magic</Badge>
        </div>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Snap or upload a receipt — we&apos;ll extract items and totals automatically.
        </p>

        {preview && (
          <div className="relative rounded-xl overflow-hidden border max-h-48">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={preview} alt="Receipt preview" className="w-full object-cover" />
          </div>
        )}

        <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-violet-300 bg-white/50 p-8 transition-colors hover:border-violet-500 hover:bg-violet-50/50 dark:border-violet-700 dark:bg-zinc-900/50">
          <input
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
            }}
            disabled={uploading}
          />
          {uploading || (status && status !== "completed" && status !== "failed") ? (
            <>
              <Loader2 className="h-10 w-10 animate-spin text-violet-600" />
              <p className="mt-2 text-sm font-medium text-violet-700">
                {uploading ? "Uploading..." : "Analyzing with AI..."}
              </p>
            </>
          ) : (
            <>
              <Camera className="h-10 w-10 text-violet-500" />
              <p className="mt-2 text-sm font-medium">Tap to scan receipt</p>
              <p className="text-xs text-zinc-500">JPG, PNG, HEIC supported</p>
            </>
          )}
        </label>

        {status === "failed" && (
          <p className="text-sm text-red-600">Could not read receipt. Try a clearer photo.</p>
        )}

        {receiptData && (
          <div className="space-y-3 rounded-xl bg-white p-4 shadow-sm dark:bg-zinc-900">
            <div className="flex items-center gap-2 text-emerald-600">
              <CheckCircle2 className="h-5 w-5" />
              <span className="font-medium">Receipt parsed!</span>
            </div>
            {receiptData.merchant && (
              <p className="font-semibold">{receiptData.merchant}</p>
            )}
            {receiptData.items && receiptData.items.length > 0 && (
              <ul className="text-sm space-y-1 max-h-32 overflow-y-auto">
                {receiptData.items.map((item, i) => (
                  <li key={i} className="flex justify-between text-zinc-600">
                    <span>{item.name}</span>
                    <span>{formatCurrency(item.amount)}</span>
                  </li>
                ))}
              </ul>
            )}
            <p className="text-lg font-bold">
              Total: {formatCurrency(receiptData.total, receiptData.currency)}
            </p>
            <p className="text-xs text-zinc-500">
              Split equally among {members.length} members
            </p>
            <Button onClick={confirmExpense} disabled={creating} className="w-full">
              {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Add expense from receipt
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

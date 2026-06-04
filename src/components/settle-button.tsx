"use client";

import { useState } from "react";
import { CreditCard, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createSettlementCheckout } from "@/actions/settlements";

export function SettleButton({
  groupId,
  toUserId,
  toName,
  amount,
}: {
  groupId: string;
  toUserId: string;
  toName: string;
  amount: number;
}) {
  const [loading, setLoading] = useState(false);

  async function handleSettle() {
    setLoading(true);
    try {
      const { url } = await createSettlementCheckout({ groupId, toUserId, amount });
      if (url) window.location.href = url;
    } catch (err) {
      alert(err instanceof Error ? err.message : "Payment failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button size="sm" variant="outline" onClick={handleSettle} disabled={loading}>
      {loading ? (
        <Loader2 className="h-3 w-3 animate-spin" />
      ) : (
        <CreditCard className="h-3 w-3" />
      )}
      Pay {toName} ${amount.toFixed(2)}
    </Button>
  );
}

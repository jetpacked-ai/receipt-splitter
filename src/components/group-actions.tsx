"use client";

import { useState } from "react";
import { Download, Mail, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { requestEmailSummary } from "@/actions/settlements";
import { generateInviteUrl } from "@/lib/utils";

export function GroupActions({
  groupId,
  inviteCode,
}: {
  groupId: string;
  inviteCode: string;
}) {
  const [copied, setCopied] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  async function copyInvite() {
    await navigator.clipboard.writeText(generateInviteUrl(inviteCode));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function sendEmail() {
    await requestEmailSummary(groupId);
    setEmailSent(true);
    setTimeout(() => setEmailSent(false), 3000);
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" size="sm" onClick={copyInvite}>
        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
        {copied ? "Copied!" : "Copy invite link"}
      </Button>
      <Button variant="outline" size="sm" asChild>
        <a href={`/api/groups/${groupId}/export`} download>
          <Download className="h-4 w-4" />
          Export CSV
        </a>
      </Button>
      <Button variant="outline" size="sm" onClick={sendEmail}>
        <Mail className="h-4 w-4" />
        {emailSent ? "Email queued!" : "Email summary"}
      </Button>
    </div>
  );
}

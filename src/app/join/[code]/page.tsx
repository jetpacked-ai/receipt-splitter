import Link from "next/link";
import { Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { joinGroupFormAction } from "@/actions/groups";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function JoinGroupPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const authUser = await getSessionUser();
  const group = await prisma.group.findUnique({ where: { inviteCode: code } });

  if (!group) {
    return (
      <div className="flex min-h-full items-center justify-center px-4">
        <Card className="max-w-md text-center">
          <CardContent className="py-12">
            <p className="text-lg font-medium">Invalid invite link</p>
            <p className="mt-2 text-zinc-500">This group may no longer exist.</p>
            <Button className="mt-6" asChild>
              <Link href="/">Go home</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!authUser) {
    return (
      <div className="flex min-h-full items-center justify-center bg-gradient-to-b from-violet-50 to-white px-4 dark:from-violet-950/20 dark:to-zinc-950">
        <Card className="max-w-md">
          <CardHeader className="text-center">
            <Users className="mx-auto h-12 w-12 text-violet-600" />
            <CardTitle>Join {group.name}</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-zinc-500">Sign in to join this expense group.</p>
            <Button asChild className="w-full">
              <Link href={`/login?next=/join/${code}`}>Sign in to join</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex min-h-full items-center justify-center px-4">
      <Card className="max-w-md">
        <CardHeader className="text-center">
          <CardTitle>Join {group.name}?</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={joinGroupFormAction}>
            <input type="hidden" name="code" value={code} />
            <Button type="submit" className="w-full">
              Join group
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

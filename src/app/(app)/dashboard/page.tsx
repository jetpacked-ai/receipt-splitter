import Link from "next/link";
import { Plus, Users, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getUserGroups } from "@/actions/groups";
import { getOrCreateDbUser } from "@/lib/auth";

export default async function DashboardPage() {
  const user = await getOrCreateDbUser();
  const groups = await getUserGroups();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">
            Hey, {user?.name?.split(" ")[0] ?? "there"} 👋
          </h1>
          <p className="mt-1 text-zinc-500">Your expense groups at a glance</p>
        </div>
        <Button asChild>
          <Link href="/groups/new">
            <Plus className="h-4 w-4" />
            New group
          </Link>
        </Button>
      </div>

      {groups.length === 0 ? (
        <Card className="mt-12 text-center">
          <CardContent className="py-16">
            <Users className="mx-auto h-12 w-12 text-zinc-300" />
            <h2 className="mt-4 text-xl font-semibold">No groups yet</h2>
            <p className="mt-2 text-zinc-500">
              Create a group or join one with an invite link.
            </p>
            <Button className="mt-6" asChild>
              <Link href="/groups/new">Create your first group</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {groups.map((group) => (
            <Link key={group.id} href={`/groups/${group.id}`}>
              <Card className="h-full transition-shadow hover:shadow-md">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle>{group.name}</CardTitle>
                    <ArrowRight className="h-5 w-5 text-zinc-400" />
                  </div>
                  {group.description && (
                    <CardDescription className="line-clamp-2">
                      {group.description}
                    </CardDescription>
                  )}
                </CardHeader>
                <CardContent>
                  <div className="flex gap-2">
                    <Badge variant="secondary">
                      {group.members.length} members
                    </Badge>
                    <Badge variant="secondary">
                      {group._count.expenses} expenses
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

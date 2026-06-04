import { AppHeader } from "@/components/app-header";
import { getOrCreateDbUser } from "@/lib/auth";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getOrCreateDbUser();

  return (
    <div className="flex min-h-full flex-col bg-zinc-50 dark:bg-zinc-950">
      <AppHeader userName={user?.name ?? user?.email} />
      <main className="flex-1">{children}</main>
    </div>
  );
}

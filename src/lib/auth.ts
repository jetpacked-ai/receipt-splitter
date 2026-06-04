import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";

export async function getSessionUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

export async function getOrCreateDbUser() {
  const authUser = await getSessionUser();
  if (!authUser?.email) return null;

  const email = authUser.email;
  const name =
    authUser.user_metadata?.full_name ??
    authUser.user_metadata?.name ??
    email.split("@")[0];

  const user = await prisma.user.upsert({
    where: { email },
    update: {
      name,
      avatarUrl: authUser.user_metadata?.avatar_url ?? undefined,
    },
    create: {
      email,
      name,
      avatarUrl: authUser.user_metadata?.avatar_url ?? undefined,
    },
  });

  return user;
}

export async function requireDbUser() {
  const user = await getOrCreateDbUser();
  if (!user) {
    throw new Error("Unauthorized");
  }
  return user;
}

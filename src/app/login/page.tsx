import Link from "next/link";
import { Sparkles } from "lucide-react";
import { LoginForm } from "@/components/login-form";

export default function LoginPage() {
  return (
    <div className="flex min-h-full flex-col items-center justify-center bg-gradient-to-b from-violet-50 to-white px-4 py-12 dark:from-violet-950/20 dark:to-zinc-950">
      <Link href="/" className="mb-8 flex items-center gap-2 font-semibold">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-500 text-white">
          <Sparkles className="h-5 w-5" />
        </span>
        <span className="text-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 bg-clip-text text-transparent">
          VibeSplit
        </span>
      </Link>
      <LoginForm />
    </div>
  );
}

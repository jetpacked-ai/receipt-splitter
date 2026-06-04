import Link from "next/link";
import {
  Sparkles,
  Users,
  Camera,
  CreditCard,
  ArrowRight,
  Receipt,
  PieChart,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const features = [
  {
    icon: Users,
    title: "Create & join groups",
    description: "Invite friends and family with a single shareable link.",
  },
  {
    icon: Camera,
    title: "AI receipt scanning",
    description: "Snap a photo — GPT-4 Vision extracts items and totals instantly.",
  },
  {
    icon: PieChart,
    title: "Flexible splits",
    description: "Split equally or set custom amounts per person.",
  },
  {
    icon: CreditCard,
    title: "Stripe settlements",
    description: "Settle up balances securely with one-click payments.",
  },
];

export default function HomePage() {
  return (
    <div className="flex min-h-full flex-col">
      <header className="border-b border-zinc-200/80 bg-white/80 backdrop-blur-lg dark:border-zinc-800 dark:bg-zinc-950/80">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-500 text-white">
              <Sparkles className="h-5 w-5" />
            </span>
            <span className="bg-gradient-to-r from-violet-600 to-fuchsia-500 bg-clip-text text-transparent">
              VibeSplit
            </span>
          </Link>
          <div className="flex gap-2">
            <Button variant="ghost" asChild>
              <Link href="/login">Sign in</Link>
            </Button>
            <Button asChild>
              <Link href="/login">Get started</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="relative overflow-hidden px-4 py-20 sm:px-6 sm:py-32">
          <div className="absolute inset-0 -z-10 bg-gradient-to-b from-violet-100/50 via-transparent to-transparent dark:from-violet-950/30" />
          <div className="mx-auto max-w-4xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-violet-50 px-4 py-1.5 text-sm text-violet-700 dark:border-violet-800 dark:bg-violet-950/50 dark:text-violet-300">
              <Receipt className="h-4 w-4" />
              AI-powered receipt scanning
            </div>
            <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
              Split expenses{" "}
              <span className="bg-gradient-to-r from-violet-600 to-fuchsia-500 bg-clip-text text-transparent">
                without the awkward math
              </span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-zinc-600 dark:text-zinc-400">
              VibeSplit helps friends and families track shared costs, scan receipts
              with AI, and settle balances through Stripe — all in one beautiful app.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Button size="lg" asChild>
                <Link href="/login">
                  Start splitting
                  <ArrowRight className="h-5 w-5" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/login">Sign in with Google</Link>
              </Button>
            </div>
          </div>
        </section>

        <section className="border-t border-zinc-200 bg-white px-4 py-20 dark:border-zinc-800 dark:bg-zinc-950 sm:px-6">
          <div className="mx-auto max-w-6xl">
            <h2 className="text-center text-3xl font-bold">Everything you need</h2>
            <p className="mx-auto mt-3 max-w-xl text-center text-zinc-500">
              From weekend trips to roommate groceries — VibeSplit keeps everyone on
              the same page.
            </p>
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {features.map((f) => (
                <Card key={f.title} className="border-zinc-100 dark:border-zinc-800">
                  <CardContent className="p-6">
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-violet-100 text-violet-600 dark:bg-violet-900/40">
                      <f.icon className="h-6 w-6" />
                    </div>
                    <h3 className="font-semibold">{f.title}</h3>
                    <p className="mt-2 text-sm text-zinc-500">{f.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-zinc-200 py-8 text-center text-sm text-zinc-500 dark:border-zinc-800">
        VibeSplit — built with Next.js, Supabase, Stripe & OpenAI
      </footer>
    </div>
  );
}

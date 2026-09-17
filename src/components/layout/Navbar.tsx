"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Cpu, LogOut, Trophy, BookOpen, Briefcase } from "lucide-react";
import { useUser } from "@/lib/hooks/useUser";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "/dashboard", label: "Learn", icon: BookOpen },
  { href: "/leaderboard", label: "Leaderboard", icon: Trophy },
  { href: "/interview-prep", label: "Interview Prep", icon: Briefcase },
];

export function Navbar() {
  const { user, loading } = useUser();
  const pathname = usePathname();
  const router = useRouter();

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-canvas/80 backdrop-blur-lg">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-semibold text-text-primary">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan to-violet flex items-center justify-center">
            <Cpu size={16} className="text-[#05060a]" />
          </div>
          <span>
            OS <span className="text-gradient">SmartLearn</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => {
            const isActive = pathname?.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm transition-colors",
                  isActive ? "text-text-primary bg-white/5" : "text-text-secondary hover:text-text-primary",
                )}
              >
                <link.icon size={14} />
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          {!loading && !user && (
            <>
              <Link href="/login" className="text-sm text-text-secondary hover:text-text-primary">
                Log in
              </Link>
              <Button size="sm" onClick={() => router.push("/login?mode=signup")}>
                Get started
              </Button>
            </>
          )}
          {!loading && user && (
            <Button variant="ghost" size="sm" onClick={handleSignOut}>
              <LogOut size={14} /> Sign out
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}

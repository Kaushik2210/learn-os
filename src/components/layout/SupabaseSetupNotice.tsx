import { DatabaseZap } from "lucide-react";
import { Card } from "@/components/ui/Card";

export function SupabaseSetupNotice() {
  return (
    <div className="max-w-lg mx-auto px-4 py-20">
      <Card className="text-center py-10">
        <DatabaseZap size={28} className="mx-auto mb-4 text-amber" />
        <h1 className="text-lg font-semibold text-text-primary mb-2">Connect Supabase to continue</h1>
        <p className="text-sm text-text-secondary leading-relaxed">
          This page needs a Supabase project for auth and progress tracking. Create one at{" "}
          <span className="text-cyan">supabase.com</span>, run{" "}
          <code className="font-mono text-xs bg-white/5 px-1.5 py-0.5 rounded">supabase/schema.sql</code>{" "}
          in the SQL editor, then set <code className="font-mono text-xs">NEXT_PUBLIC_SUPABASE_URL</code>{" "}
          and <code className="font-mono text-xs">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> in{" "}
          <code className="font-mono text-xs">.env.local</code>.
        </p>
      </Card>
    </div>
  );
}

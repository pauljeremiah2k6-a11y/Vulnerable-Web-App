import { AuthGuard } from '@/components/AuthGuard';
import { AppShell } from '@/components/layout/AppShell';
import { Link } from 'wouter';
import {
  useGetMe,
  useListFlags,
  useGetDifficulty,
  useSetDifficulty,
  getGetDifficultyQueryKey,
  getListFlagsQueryKey,
} from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { Shield, CheckCircle, Circle, Lock, ChevronRight, Terminal } from 'lucide-react';

const CHALLENGE_PATHS: Record<string, string> = {
  'sql-injection': '/login',
  'idor': '/users',
  'file-upload': '/upload',
  'stored-xss': '/comments',
  'reflected-xss': '/search',
  'command-injection': '/admin',
  'sensitive-exposure': '/admin',
  'broken-auth': '/admin',
};

const DIFFICULTY_DESCRIPTIONS: Record<string, string> = {
  low: 'No filtering or protections — payloads work as-is',
  medium: 'Basic blacklist filtering applied — bypass techniques required',
  high: 'Stricter defenses — advanced techniques and obfuscation needed',
};

export default function Dashboard() {
  return (
    <AuthGuard>
      <AppShell>
        <DashboardContent />
      </AppShell>
    </AuthGuard>
  );
}

function DashboardContent() {
  const { data: user } = useGetMe();
  const { data: flags, isLoading: flagsLoading } = useListFlags();
  const { data: difficulty } = useGetDifficulty();
  const setDifficulty = useSetDifficulty();
  const queryClient = useQueryClient();

  const earnedCount = flags?.filter(f => f.earned).length ?? 0;
  const totalFlags = flags?.length ?? 8;
  const progressPct = totalFlags > 0 ? Math.round((earnedCount / totalFlags) * 100) : 0;

  const handleSetDifficulty = (level: string) => {
    setDifficulty.mutate(
      { data: { level } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetDifficultyQueryKey() });
          queryClient.invalidateQueries({ queryKey: getListFlagsQueryKey() });
        },
      }
    );
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Terminal className="w-4 h-4 text-primary" />
            <span className="text-xs text-muted-foreground tracking-widest uppercase" style={{ fontFamily: 'Space Mono, monospace' }}>
              Training Dashboard
            </span>
          </div>
          <h1 className="text-xl font-bold text-foreground">
            Welcome back, <span className="text-primary">{user?.username}</span>
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Session authenticated — role: <span className="text-primary" style={{ fontFamily: 'Space Mono, monospace' }}>{user?.role}</span>
          </p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-primary" style={{ fontFamily: 'Space Mono, monospace' }}>
            {earnedCount}/{totalFlags}
          </div>
          <div className="text-xs text-muted-foreground">Flags Captured</div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="border border-border rounded bg-card p-4">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-medium text-foreground">Overall Progress</span>
          <span className="text-xs text-primary" style={{ fontFamily: 'Space Mono, monospace' }}>{progressPct}%</span>
        </div>
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-all duration-700"
            style={{ width: `${progressPct}%` }}
            data-testid="progress-bar"
          />
        </div>
        <div className="flex justify-between mt-2">
          <span className="text-[10px] text-muted-foreground" style={{ fontFamily: 'Space Mono, monospace' }}>0x00</span>
          <span className="text-[10px] text-muted-foreground" style={{ fontFamily: 'Space Mono, monospace' }}>0x08</span>
        </div>
      </div>

      {/* Difficulty selector */}
      <div className="border border-border rounded bg-card p-4">
        <div className="flex items-center justify-between mb-3">
          <div>
            <span className="text-xs font-medium text-foreground">Difficulty Level</span>
            {difficulty && (
              <p className="text-xs text-muted-foreground mt-0.5">{DIFFICULTY_DESCRIPTIONS[difficulty.level] ?? ''}</p>
            )}
          </div>
          {setDifficulty.isPending && (
            <span className="text-[10px] text-muted-foreground" style={{ fontFamily: 'Space Mono, monospace' }}>Applying...</span>
          )}
        </div>
        <div className="flex gap-2">
          {(['low', 'medium', 'high'] as const).map(level => {
            const active = difficulty?.level === level;
            const colors = {
              low: active ? 'bg-green-500/10 border-green-500/40 text-green-400' : 'border-border text-muted-foreground hover:border-green-500/20 hover:text-green-400/70',
              medium: active ? 'bg-amber-500/10 border-amber-500/40 text-amber-400' : 'border-border text-muted-foreground hover:border-amber-500/20 hover:text-amber-400/70',
              high: active ? 'bg-red-500/10 border-red-500/40 text-red-400' : 'border-border text-muted-foreground hover:border-red-500/20 hover:text-red-400/70',
            };
            return (
              <button
                key={level}
                onClick={() => handleSetDifficulty(level)}
                disabled={setDifficulty.isPending}
                className={`flex-1 px-3 py-2 rounded border text-xs font-medium capitalize tracking-wider transition-colors ${colors[level]}`}
                style={{ fontFamily: 'Space Mono, monospace' }}
                data-testid={`button-difficulty-${level}`}
              >
                {level}
              </button>
            );
          })}
        </div>
      </div>

      {/* Flags / Challenge list */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-muted-foreground tracking-widest uppercase" style={{ fontFamily: 'Space Mono, monospace' }}>
            Challenge Status
          </span>
          <span className="text-[10px] text-muted-foreground" style={{ fontFamily: 'Space Mono, monospace' }}>
            {earnedCount} / {totalFlags} captured
          </span>
        </div>

        <div className="border border-border rounded overflow-hidden">
          {/* Table header */}
          <div className="grid grid-cols-12 px-4 py-2 bg-muted border-b border-border text-[10px] text-muted-foreground tracking-widest uppercase" style={{ fontFamily: 'Space Mono, monospace' }}>
            <div className="col-span-1">St.</div>
            <div className="col-span-3">Challenge</div>
            <div className="col-span-2">Type</div>
            <div className="col-span-2">Difficulty</div>
            <div className="col-span-3 hidden md:block">Earned At</div>
            <div className="col-span-1"></div>
          </div>

          {flagsLoading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="grid grid-cols-12 px-4 py-3 border-b border-border last:border-0 animate-pulse">
                <div className="col-span-1"><div className="w-4 h-4 rounded-full bg-muted" /></div>
                <div className="col-span-3"><div className="h-3 bg-muted rounded w-3/4" /></div>
                <div className="col-span-2"><div className="h-3 bg-muted rounded w-2/3" /></div>
                <div className="col-span-2"><div className="h-3 bg-muted rounded w-1/2" /></div>
                <div className="col-span-3 hidden md:block"><div className="h-3 bg-muted rounded w-3/4" /></div>
                <div className="col-span-1" />
              </div>
            ))
          ) : (
            flags?.map((flag, i) => {
              const path = CHALLENGE_PATHS[flag.name] ?? '/dashboard';
              const diffColor = flag.difficulty === 'low'
                ? 'text-green-400'
                : flag.difficulty === 'medium'
                ? 'text-amber-400'
                : 'text-red-400';

              return (
                <Link
                  key={flag.name}
                  href={path}
                  className={`grid grid-cols-12 px-4 py-3 border-b border-border last:border-0 hover:bg-primary/5 transition-colors group ${i % 2 === 0 ? '' : 'bg-muted/10'}`}
                  data-testid={`flag-row-${flag.name}`}
                >
                  <div className="col-span-1">
                    {flag.earned ? (
                      <CheckCircle className="w-4 h-4 text-primary" />
                    ) : (
                      <Circle className="w-4 h-4 text-muted-foreground/40" />
                    )}
                  </div>
                  <div className="col-span-3">
                    <div className={`text-xs font-medium ${flag.earned ? 'text-primary' : 'text-foreground/70'}`}>
                      {flag.description}
                    </div>
                    {flag.earned && flag.value && (
                      <div className="text-[10px] text-primary/60 mt-0.5 truncate max-w-32" style={{ fontFamily: 'Space Mono, monospace' }}>
                        {flag.value}
                      </div>
                    )}
                  </div>
                  <div className="col-span-2">
                    <span className="text-xs text-muted-foreground capitalize" style={{ fontFamily: 'Space Mono, monospace' }}>
                      {flag.name.replace(/-/g, '_')}
                    </span>
                  </div>
                  <div className="col-span-2">
                    <span className={`text-xs capitalize ${diffColor}`} style={{ fontFamily: 'Space Mono, monospace' }}>
                      {flag.difficulty}
                    </span>
                  </div>
                  <div className="col-span-3 hidden md:block">
                    <span className="text-xs text-muted-foreground" style={{ fontFamily: 'Space Mono, monospace' }}>
                      {flag.earned && flag.earnedAt
                        ? new Date(flag.earnedAt).toLocaleString()
                        : flag.earned
                        ? 'captured'
                        : (
                          <span className="flex items-center gap-1">
                            <Lock className="w-3 h-3" />
                            <span>not captured</span>
                          </span>
                        )}
                    </span>
                  </div>
                  <div className="col-span-1 flex justify-end">
                    <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/40 group-hover:text-muted-foreground transition-colors" />
                  </div>
                </Link>
              );
            })
          )}
        </div>
      </div>

      {/* Quick reference */}
      <div className="border border-border rounded bg-card p-4">
        <div className="text-xs text-muted-foreground tracking-widest uppercase mb-3" style={{ fontFamily: 'Space Mono, monospace' }}>
          Quick Reference — Common Payloads
        </div>
        <div className="grid md:grid-cols-2 gap-2 text-xs" style={{ fontFamily: 'Space Mono, monospace' }}>
          {[
            ["SQLi bypass", "admin'--"],
            ["SQLi union", "' UNION SELECT 1,2,3--"],
            ["Stored XSS", "<script>alert(document.cookie)</script>"],
            ["Reflected XSS", "<img src=x onerror=alert(1)>"],
            ["Cmd injection", "127.0.0.1; cat /etc/passwd"],
            ["IDOR", "Change /users/1 to /users/2"],
          ].map(([label, payload]) => (
            <div key={label} className="flex gap-2 items-start">
              <span className="text-muted-foreground w-28 flex-shrink-0">{label}:</span>
              <span className="text-primary/80 break-all">{payload}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

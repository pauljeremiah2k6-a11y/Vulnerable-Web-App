import { useState } from 'react';
import { useListAdminUsers, useGetAdminStats, usePingHost, getListAdminUsersQueryKey, getGetAdminStatsQueryKey } from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { Shield, Terminal, Lock, AlertTriangle, Eye, EyeOff, Wifi, Users, Server } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { FlagCapture } from '@/components/FlagCapture';

export default function Admin() {
  const [password, setPassword] = useState('');
  const [submittedPassword, setSubmittedPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [pingHost, setPingHost] = useState('');
  const [pingOutput, setPingOutput] = useState<string | null>(null);
  const [flag, setFlag] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const isUnlocked = submittedPassword !== '';

  const { data: adminUsers, isLoading: usersLoading, error: usersError } = useListAdminUsers(
    { password: submittedPassword },
    {
      query: {
        enabled: isUnlocked,
        queryKey: getListAdminUsersQueryKey({ password: submittedPassword }),
      },
    }
  );

  const { data: adminStats, isLoading: statsLoading, error: statsError } = useGetAdminStats(
    { password: submittedPassword },
    {
      query: {
        enabled: isUnlocked,
        queryKey: getGetAdminStatsQueryKey({ password: submittedPassword }),
      },
    }
  );

  const pingMutation = usePingHost();

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedPassword(password);
    queryClient.invalidateQueries({ queryKey: getListAdminUsersQueryKey({ password }) });
    queryClient.invalidateQueries({ queryKey: getGetAdminStatsQueryKey({ password }) });
  };

  const handlePing = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pingHost.trim()) return;
    pingMutation.mutate(
      { data: { host: pingHost } },
      {
        onSuccess: (result) => {
          setPingOutput(result.output);
          if (result.flag) {
            setFlag(result.flag);
          }
        },
        onError: () => {
          setPingOutput('Error: ping command failed');
        },
      }
    );
  };

  const isWrongPassword = isUnlocked && (usersError || statsError);
  const isAuthorized = isUnlocked && adminUsers && !usersError;

  return (
    <div className="min-h-[100dvh] bg-background grid-bg">
      {/* Secret page header */}
      <div className="border-b border-border bg-card/80 px-6 py-3 flex items-center gap-3">
        <Shield className="w-4 h-4 text-amber-400" />
        <span className="text-xs font-bold tracking-widest text-amber-400" style={{ fontFamily: 'Space Mono, monospace' }}>
          ADMIN PANEL
        </span>
        <span className="text-[10px] text-muted-foreground" style={{ fontFamily: 'Space Mono, monospace' }}>
          /admin — not linked in navigation
        </span>
        <div className="ml-auto flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-amber-400" />
          <span className="text-[10px] text-muted-foreground" style={{ fontFamily: 'Space Mono, monospace' }}>
            Challenge 6, 7, 8
          </span>
        </div>
      </div>

      <div className="p-6 max-w-5xl mx-auto space-y-6">
        {/* Discovery badge */}
        <div className="border border-primary/20 rounded bg-primary/5 p-3 flex items-start gap-2">
          <AlertTriangle className="w-3.5 h-3.5 text-primary flex-shrink-0 mt-0.5" />
          <div className="text-xs text-muted-foreground">
            <span className="text-primary font-medium">You found the hidden admin panel!</span>{' '}
            This page is not linked anywhere in the UI. Real attackers discover paths like this via directory brute forcing
            (e.g., gobuster, dirsearch) or by reading JavaScript bundles.
          </div>
        </div>

        {/* Password auth */}
        <div className="border border-border rounded bg-card overflow-hidden">
          <div className="px-4 py-3 bg-muted border-b border-border flex items-center gap-2">
            <Lock className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-xs text-muted-foreground tracking-widest uppercase" style={{ fontFamily: 'Space Mono, monospace' }}>
              Challenge 8 — Broken Authentication / Weak Credentials
            </span>
          </div>
          <div className="p-4">
            <p className="text-xs text-muted-foreground mb-3">
              This panel is "protected" by a password. The password is trivially guessable — no rate limiting, no lockout.
              Try common admin passwords: <code className="text-primary bg-muted px-1 rounded text-[10px]" style={{ fontFamily: 'Space Mono, monospace' }}>admin</code>,{' '}
              <code className="text-primary bg-muted px-1 rounded text-[10px]" style={{ fontFamily: 'Space Mono, monospace' }}>admin123</code>,{' '}
              <code className="text-primary bg-muted px-1 rounded text-[10px]" style={{ fontFamily: 'Space Mono, monospace' }}>password</code>
            </p>
            <form onSubmit={handleAuth} className="flex gap-3">
              <div className="relative flex-1">
                <Input
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter admin password"
                  className="bg-background border-input text-sm pr-10"
                  style={{ fontFamily: 'Space Mono, monospace' }}
                  data-testid="input-admin-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <Button
                type="submit"
                className="bg-amber-500/20 text-amber-400 border border-amber-500/30 hover:bg-amber-500/30"
                data-testid="button-admin-auth"
              >
                Authenticate
              </Button>
            </form>

            {isWrongPassword && (
              <div className="mt-2 text-xs text-destructive" style={{ fontFamily: 'Space Mono, monospace' }} data-testid="text-admin-auth-error">
                Access denied — wrong password
              </div>
            )}
            {isAuthorized && (
              <div className="mt-2 flex items-center gap-1.5 text-xs text-primary" style={{ fontFamily: 'Space Mono, monospace' }} data-testid="text-admin-auth-success">
                <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                Access granted — authenticated as admin
              </div>
            )}
          </div>
        </div>

        {isAuthorized && (
          <>
            {/* Stats — Challenge 7 */}
            {statsLoading ? (
              <div className="border border-border rounded bg-card p-6 animate-pulse">
                <div className="h-4 bg-muted rounded w-48 mb-4" />
                <div className="grid grid-cols-3 gap-4">
                  {[...Array(3)].map((_, i) => <div key={i} className="h-12 bg-muted rounded" />)}
                </div>
              </div>
            ) : adminStats && (
              <div className="border border-border rounded bg-card overflow-hidden">
                <div className="px-4 py-3 bg-muted border-b border-border flex items-center gap-2">
                  <Server className="w-3.5 h-3.5 text-primary" />
                  <span className="text-xs text-muted-foreground tracking-widest uppercase" style={{ fontFamily: 'Space Mono, monospace' }}>
                    Challenge 7 — Sensitive Data Exposure
                  </span>
                </div>
                <div className="p-4">
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div className="border border-border rounded bg-background/50 p-3 text-center">
                      <div className="text-2xl font-bold text-primary" style={{ fontFamily: 'Space Mono, monospace' }} data-testid="stat-total-users">
                        {adminStats.totalUsers}
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">Total Users</div>
                    </div>
                    <div className="border border-border rounded bg-background/50 p-3 text-center">
                      <div className="text-2xl font-bold text-primary" style={{ fontFamily: 'Space Mono, monospace' }} data-testid="stat-total-comments">
                        {adminStats.totalComments}
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">Comments</div>
                    </div>
                    <div className="border border-border rounded bg-background/50 p-3 text-center">
                      <div className="text-xs font-mono text-amber-400 break-all" data-testid="stat-server-info">
                        {adminStats.serverInfo}
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">Server Info</div>
                    </div>
                  </div>
                  {adminStats.flag && (
                    <div className="border border-primary/30 rounded bg-primary/5 p-3">
                      <div className="text-[10px] text-muted-foreground mb-1" style={{ fontFamily: 'Space Mono, monospace' }}>Flag (Admin Stats)</div>
                      <div className="text-sm text-primary font-bold" style={{ fontFamily: 'Space Mono, monospace' }} data-testid="text-stats-flag">
                        {adminStats.flag}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Ping tool — Challenge 6 */}
            <div className="border border-border rounded bg-card overflow-hidden">
              <div className="px-4 py-3 bg-muted border-b border-border flex items-center gap-2">
                <Wifi className="w-3.5 h-3.5 text-primary" />
                <span className="text-xs text-muted-foreground tracking-widest uppercase" style={{ fontFamily: 'Space Mono, monospace' }}>
                  Challenge 6 — Command Injection (Ping Tool)
                </span>
              </div>
              <div className="p-4 space-y-3">
                <p className="text-xs text-muted-foreground">
                  This ping tool passes input directly to the OS. Inject shell commands after the host with{' '}
                  <code className="text-primary bg-muted px-1 rounded text-[10px]" style={{ fontFamily: 'Space Mono, monospace' }}>;</code>{' '}
                  or{' '}
                  <code className="text-primary bg-muted px-1 rounded text-[10px]" style={{ fontFamily: 'Space Mono, monospace' }}>&&</code>{' '}
                  or{' '}
                  <code className="text-primary bg-muted px-1 rounded text-[10px]" style={{ fontFamily: 'Space Mono, monospace' }}>|</code>.
                </p>

                <form onSubmit={handlePing} className="flex gap-3">
                  <Input
                    value={pingHost}
                    onChange={e => setPingHost(e.target.value)}
                    placeholder="127.0.0.1 or inject: 127.0.0.1; cat /etc/passwd"
                    className="flex-1 bg-background border-input text-sm"
                    style={{ fontFamily: 'Space Mono, monospace' }}
                    data-testid="input-ping-host"
                  />
                  <Button
                    type="submit"
                    disabled={pingMutation.isPending || !pingHost.trim()}
                    className="bg-primary/10 text-primary border border-primary/30 hover:bg-primary/20"
                    data-testid="button-ping"
                  >
                    <Wifi className="w-3.5 h-3.5 mr-2" />
                    {pingMutation.isPending ? 'Pinging...' : 'Ping'}
                  </Button>
                </form>

                {/* Command injection payloads */}
                <div>
                  <p className="text-[10px] text-muted-foreground mb-1.5" style={{ fontFamily: 'Space Mono, monospace' }}>
                    Injection payloads:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      '127.0.0.1; id',
                      '127.0.0.1; cat /etc/passwd',
                      '127.0.0.1 && whoami',
                      '127.0.0.1 | ls /',
                    ].map(p => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPingHost(p)}
                        className="text-[10px] text-primary/70 bg-primary/5 border border-primary/20 rounded px-1.5 py-0.5 hover:bg-primary/10 transition-colors"
                        style={{ fontFamily: 'Space Mono, monospace' }}
                        data-testid={`cmd-payload-${p.slice(0, 20)}`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>

                {pingOutput !== null && (
                  <div className="border border-border rounded bg-background overflow-hidden" data-testid="ping-output">
                    <div className="px-3 py-2 bg-muted/50 border-b border-border flex items-center gap-2">
                      <Terminal className="w-3 h-3 text-primary" />
                      <span className="text-[10px] text-muted-foreground" style={{ fontFamily: 'Space Mono, monospace' }}>
                        Command Output
                      </span>
                    </div>
                    <pre className="p-3 text-xs text-primary/80 overflow-x-auto whitespace-pre-wrap max-h-64" style={{ fontFamily: 'Space Mono, monospace' }}>
                      {pingOutput || '(no output)'}
                    </pre>
                  </div>
                )}
              </div>
            </div>

            {/* User table with plaintext passwords — Challenge 7 */}
            {usersLoading ? (
              <div className="border border-border rounded bg-card p-6 animate-pulse">
                <div className="h-4 bg-muted rounded w-48 mb-4" />
                <div className="space-y-2">
                  {[...Array(4)].map((_, i) => <div key={i} className="h-8 bg-muted rounded" />)}
                </div>
              </div>
            ) : adminUsers && (
              <div className="border border-border rounded bg-card overflow-hidden">
                <div className="px-4 py-3 bg-muted border-b border-border flex items-center gap-2">
                  <Users className="w-3.5 h-3.5 text-destructive" />
                  <span className="text-xs text-muted-foreground tracking-widest uppercase" style={{ fontFamily: 'Space Mono, monospace' }}>
                    Challenge 7 — Plaintext Password Exposure
                  </span>
                  <span className="ml-auto text-[10px] text-destructive border border-destructive/30 rounded px-1.5 py-0.5 bg-destructive/10" style={{ fontFamily: 'Space Mono, monospace' }}>
                    CRITICAL
                  </span>
                </div>

                <div className="p-3">
                  <div className="flex items-start gap-2 mb-3 p-2 border border-destructive/20 rounded bg-destructive/5">
                    <AlertTriangle className="w-3.5 h-3.5 text-destructive flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-destructive/80">
                      Passwords are stored and transmitted in plaintext. This is a critical security vulnerability in the database layer.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-12 px-4 py-2 bg-muted/50 border-b border-border text-[10px] text-muted-foreground tracking-widest uppercase" style={{ fontFamily: 'Space Mono, monospace' }}>
                  <div className="col-span-1">ID</div>
                  <div className="col-span-3">Username</div>
                  <div className="col-span-3">Email</div>
                  <div className="col-span-2">Role</div>
                  <div className="col-span-3 text-destructive">Password</div>
                </div>

                {adminUsers.map((user, i) => (
                  <div
                    key={user.id}
                    className={`grid grid-cols-12 px-4 py-3 border-b border-border last:border-0 items-center ${i % 2 === 0 ? '' : 'bg-muted/10'}`}
                    data-testid={`admin-user-row-${user.id}`}
                  >
                    <div className="col-span-1 text-xs text-muted-foreground" style={{ fontFamily: 'Space Mono, monospace' }}>{user.id}</div>
                    <div className="col-span-3 text-xs font-medium text-foreground">{user.username}</div>
                    <div className="col-span-3 text-xs text-muted-foreground truncate" style={{ fontFamily: 'Space Mono, monospace' }}>{user.email}</div>
                    <div className="col-span-2">
                      <span className={`text-xs ${user.role === 'admin' ? 'text-amber-400' : 'text-muted-foreground'}`} style={{ fontFamily: 'Space Mono, monospace' }}>
                        {user.role}
                      </span>
                    </div>
                    <div className="col-span-3 text-xs text-destructive font-bold" style={{ fontFamily: 'Space Mono, monospace' }} data-testid={`admin-password-${user.id}`}>
                      {user.password}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {!isUnlocked && (
          <div className="border border-border rounded bg-card p-8 text-center">
            <Lock className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <div className="text-sm font-medium text-foreground mb-1">Panel Locked</div>
            <div className="text-xs text-muted-foreground">
              Enter the admin password above to access the panel contents
            </div>
          </div>
        )}
      </div>

      {flag && (
        <FlagCapture flag={flag} onDismiss={() => setFlag(null)} />
      )}
    </div>
  );
}

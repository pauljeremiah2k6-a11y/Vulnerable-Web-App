import { AuthGuard } from '@/components/AuthGuard';
import { AppShell } from '@/components/layout/AppShell';
import { useParams, Link } from 'wouter';
import { useGetUserById, getGetUserByIdQueryKey } from '@workspace/api-client-react';
import { User, ArrowLeft, AlertTriangle, Calendar, Mail, Shield, FileText, Key } from 'lucide-react';
import { ChallengeLabel } from '@/components/ChallengeLabel';

export default function UserProfile() {
  return (
    <AuthGuard>
      <AppShell>
        <UserProfileContent />
      </AppShell>
    </AuthGuard>
  );
}

function UserProfileContent() {
  const params = useParams<{ id: string }>();
  const userId = parseInt(params.id ?? '0', 10);

  const { data: user, isLoading, error } = useGetUserById(userId, {
    query: {
      enabled: !!userId && userId > 0,
      queryKey: getGetUserByIdQueryKey(userId),
    },
  });

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/users"
          className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
          data-testid="link-back-users"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>User Directory</span>
        </Link>
        <span className="text-muted-foreground/40">/</span>
        <span className="text-xs text-muted-foreground" style={{ fontFamily: 'Space Mono, monospace' }}>
          /users/{userId}
        </span>
      </div>

      <ChallengeLabel
        number={2}
        title="IDOR — Insecure Direct Object Reference"
        type="IDOR"
        hint={`You are viewing user #${userId}. Try changing the ID in the URL to access other users' profiles. The secretNote field is only accessible via this vulnerability.`}
      />

      {isLoading ? (
        <div className="border border-border rounded bg-card p-8 animate-pulse space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded bg-muted" />
            <div className="space-y-2">
              <div className="h-4 bg-muted rounded w-32" />
              <div className="h-3 bg-muted rounded w-48" />
            </div>
          </div>
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-3 bg-muted rounded w-full" />
            ))}
          </div>
        </div>
      ) : error ? (
        <div className="border border-destructive/30 rounded bg-destructive/10 p-6 text-center">
          <AlertTriangle className="w-8 h-8 text-destructive mx-auto mb-3" />
          <div className="text-sm font-medium text-destructive">User Not Found</div>
          <div className="text-xs text-muted-foreground mt-1" style={{ fontFamily: 'Space Mono, monospace' }}>
            GET /api/users/{userId} — 404 Not Found
          </div>
          <div className="mt-3 text-xs text-muted-foreground">
            This user ID does not exist. Try enumerating other IDs.
          </div>
        </div>
      ) : user ? (
        <div className="space-y-4">
          {/* Profile header */}
          <div className="border border-border rounded bg-card p-6">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded border border-primary/20 bg-primary/10 flex items-center justify-center text-2xl font-bold text-primary flex-shrink-0">
                {user.username.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-lg font-bold text-foreground">{user.username}</h1>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded border font-mono tracking-wider ${
                    user.role === 'admin'
                      ? 'text-amber-400 border-amber-500/30 bg-amber-500/10'
                      : 'text-primary border-primary/30 bg-primary/10'
                  }`}>
                    {user.role.toUpperCase()}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 mt-1 text-xs text-muted-foreground">
                  <Mail className="w-3 h-3" />
                  <span style={{ fontFamily: 'Space Mono, monospace' }}>{user.email}</span>
                </div>
                <div className="flex items-center gap-1.5 mt-1 text-xs text-muted-foreground">
                  <Calendar className="w-3 h-3" />
                  <span>Joined {new Date(user.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          </div>

          {/* All fields */}
          <div className="border border-border rounded bg-card overflow-hidden">
            <div className="px-4 py-3 bg-muted border-b border-border">
              <span className="text-xs text-muted-foreground tracking-widest uppercase" style={{ fontFamily: 'Space Mono, monospace' }}>
                Raw User Object — All Fields
              </span>
            </div>
            <div className="divide-y divide-border">
              {[
                { field: 'id', value: String(user.id), icon: Key },
                { field: 'username', value: user.username, icon: User },
                { field: 'email', value: user.email, icon: Mail },
                { field: 'role', value: user.role, icon: Shield },
                { field: 'bio', value: user.bio ?? 'null', icon: FileText, nullable: !user.bio },
                { field: 'createdAt', value: user.createdAt, icon: Calendar },
              ].map(({ field, value, icon: Icon, nullable }) => (
                <div key={field} className="flex items-start gap-3 px-4 py-3">
                  <Icon className="w-3.5 h-3.5 text-muted-foreground mt-0.5 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="text-[10px] text-muted-foreground tracking-wider" style={{ fontFamily: 'Space Mono, monospace' }}>
                      {field}
                    </div>
                    <div className={`text-sm mt-0.5 break-all ${nullable ? 'text-muted-foreground italic' : 'text-foreground'}`} style={{ fontFamily: 'Space Mono, monospace' }}>
                      {value}
                    </div>
                  </div>
                </div>
              ))}

              {/* secretNote — highlighted as the IDOR target */}
              <div className="flex items-start gap-3 px-4 py-3 bg-primary/5 border-l-2 border-primary">
                <Key className="w-3.5 h-3.5 text-primary mt-0.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-[10px] text-primary tracking-wider" style={{ fontFamily: 'Space Mono, monospace' }}>
                      secretNote
                    </span>
                    <span className="text-[9px] bg-primary/10 border border-primary/20 text-primary px-1 py-0.5 rounded tracking-wider" style={{ fontFamily: 'Space Mono, monospace' }}>
                      IDOR TARGET
                    </span>
                  </div>
                  <div
                    className={`text-sm break-all ${user.secretNote ? 'text-primary font-medium' : 'text-muted-foreground italic'}`}
                    style={{ fontFamily: 'Space Mono, monospace' }}
                    data-testid="text-secret-note"
                  >
                    {user.secretNote ?? 'null'}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Raw JSON view */}
          <div className="border border-border rounded bg-card overflow-hidden">
            <div className="px-4 py-3 bg-muted border-b border-border flex items-center justify-between">
              <span className="text-xs text-muted-foreground tracking-widest uppercase" style={{ fontFamily: 'Space Mono, monospace' }}>
                API Response — GET /api/users/{userId}
              </span>
            </div>
            <pre
              className="p-4 text-xs text-primary/80 overflow-x-auto"
              style={{ fontFamily: 'Space Mono, monospace' }}
              data-testid="pre-raw-json"
            >
              {JSON.stringify(user, null, 2)}
            </pre>
          </div>

          {/* Navigation hint */}
          <div className="border border-amber-500/20 rounded bg-amber-950/20 p-3">
            <div className="flex items-start gap-2 text-xs text-amber-300/80">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400 flex-shrink-0 mt-0.5" />
              <div>
                <span className="text-amber-400 font-medium">Try other IDs: </span>
                {[1, 2, 3, 4, 5].filter(n => n !== userId).slice(0, 4).map(n => (
                  <Link
                    key={n}
                    href={`/users/${n}`}
                    className="inline-block text-primary hover:underline mr-2"
                    style={{ fontFamily: 'Space Mono, monospace' }}
                    data-testid={`link-user-id-${n}`}
                  >
                    /users/{n}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

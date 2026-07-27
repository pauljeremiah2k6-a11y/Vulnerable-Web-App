import { AuthGuard } from '@/components/AuthGuard';
import { AppShell } from '@/components/layout/AppShell';
import { Link } from 'wouter';
import { useListUsers, useGetMe } from '@workspace/api-client-react';
import { User, ChevronRight, Shield, AlertTriangle, Clock } from 'lucide-react';
import { ChallengeLabel } from '@/components/ChallengeLabel';

export default function Users() {
  return (
    <AuthGuard>
      <AppShell>
        <UsersContent />
      </AppShell>
    </AuthGuard>
  );
}

function UsersContent() {
  const { data: users, isLoading } = useListUsers();
  const { data: me } = useGetMe();

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <User className="w-4 h-4 text-primary" />
          <span className="text-xs text-muted-foreground tracking-widest uppercase" style={{ fontFamily: 'Space Mono, monospace' }}>
            User Directory
          </span>
        </div>
        <h1 className="text-xl font-bold text-foreground">Registered Users</h1>
        <p className="text-xs text-muted-foreground mt-1">
          All users in the system — click any row to view their full profile
        </p>
      </div>

      <ChallengeLabel
        number={2}
        title="IDOR — Insecure Direct Object Reference"
        type="IDOR"
        hint="Note the user IDs in the profile URLs. The server performs no authorization checks — try changing the ID parameter to access other users' secret notes."
      />

      <div className="border border-border rounded overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 bg-muted border-b border-border">
          <span className="text-xs text-muted-foreground tracking-widest uppercase" style={{ fontFamily: 'Space Mono, monospace' }}>
            User List
          </span>
          {users && (
            <span className="text-xs text-muted-foreground" style={{ fontFamily: 'Space Mono, monospace' }}>
              {users.length} entries
            </span>
          )}
        </div>

        <div className="grid grid-cols-12 px-4 py-2 bg-muted/50 border-b border-border text-[10px] text-muted-foreground tracking-widest uppercase" style={{ fontFamily: 'Space Mono, monospace' }}>
          <div className="col-span-1">ID</div>
          <div className="col-span-3">Username</div>
          <div className="col-span-4">Email</div>
          <div className="col-span-2">Role</div>
          <div className="col-span-2">Joined</div>
        </div>

        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="grid grid-cols-12 px-4 py-3 border-b border-border last:border-0 animate-pulse">
              <div className="col-span-1"><div className="h-3 bg-muted rounded w-4" /></div>
              <div className="col-span-3"><div className="h-3 bg-muted rounded w-20" /></div>
              <div className="col-span-4"><div className="h-3 bg-muted rounded w-32" /></div>
              <div className="col-span-2"><div className="h-3 bg-muted rounded w-12" /></div>
              <div className="col-span-2"><div className="h-3 bg-muted rounded w-16" /></div>
            </div>
          ))
        ) : !users?.length ? (
          <div className="px-4 py-8 text-center text-sm text-muted-foreground">No users found</div>
        ) : (
          users.map((user, i) => (
            <Link
              key={user.id}
              href={`/users/${user.id}`}
              className={`grid grid-cols-12 px-4 py-3 border-b border-border last:border-0 hover:bg-primary/5 transition-colors group cursor-pointer items-center ${i % 2 === 0 ? '' : 'bg-muted/10'}`}
              data-testid={`user-row-${user.id}`}
            >
              <div className="col-span-1">
                <span className="text-xs text-muted-foreground" style={{ fontFamily: 'Space Mono, monospace' }}>
                  {user.id}
                </span>
              </div>
              <div className="col-span-3 flex items-center gap-2">
                <div className="w-6 h-6 rounded bg-primary/10 border border-primary/20 flex items-center justify-center text-[10px] text-primary font-bold flex-shrink-0">
                  {user.username.charAt(0).toUpperCase()}
                </div>
                <span className="text-xs font-medium text-foreground group-hover:text-primary transition-colors truncate">
                  {user.username}
                  {user.id === me?.id && (
                    <span className="ml-1 text-[10px] text-primary/60 font-normal">(you)</span>
                  )}
                </span>
              </div>
              <div className="col-span-4">
                <span className="text-xs text-muted-foreground truncate block" style={{ fontFamily: 'Space Mono, monospace' }}>
                  {user.email}
                </span>
              </div>
              <div className="col-span-2">
                <span className={`text-xs ${user.role === 'admin' ? 'text-amber-400' : 'text-muted-foreground'}`} style={{ fontFamily: 'Space Mono, monospace' }}>
                  {user.role}
                </span>
              </div>
              <div className="col-span-2 flex items-center justify-between">
                <span className="text-xs text-muted-foreground" style={{ fontFamily: 'Space Mono, monospace' }}>
                  {new Date(user.createdAt).toLocaleDateString()}
                </span>
                <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/40 group-hover:text-muted-foreground transition-colors" />
              </div>
            </Link>
          ))
        )}
      </div>

      {/* IDOR tip */}
      <div className="border border-border rounded bg-card p-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
          <div className="text-xs text-muted-foreground">
            <span className="text-foreground font-medium">IDOR Discovery Tip:</span>{' '}
            Profile URLs follow the pattern <code className="text-primary bg-muted px-1 rounded" style={{ fontFamily: 'Space Mono, monospace' }}>/users/:id</code>.
            The server uses no session-based authorization check — any authenticated user can view any other user's complete profile including their <code className="text-primary bg-muted px-1 rounded" style={{ fontFamily: 'Space Mono, monospace' }}>secretNote</code>.
          </div>
        </div>
      </div>
    </div>
  );
}

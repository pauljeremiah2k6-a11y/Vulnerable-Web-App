import { useEffect } from 'react';
import { useLocation } from 'wouter';
import { useGetMe } from '@workspace/api-client-react';
import { AuthGuard } from '@/components/AuthGuard';

function ProfileRedirect() {
  const { data: me } = useGetMe();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (me?.id) {
      setLocation(`/users/${me.id}`);
    }
  }, [me, setLocation]);

  return (
    <div className="flex items-center justify-center h-[100dvh] bg-background">
      <div className="text-xs text-muted-foreground" style={{ fontFamily: 'Space Mono, monospace' }}>
        Redirecting to your profile...
      </div>
    </div>
  );
}

export default function Profile() {
  return (
    <AuthGuard>
      <ProfileRedirect />
    </AuthGuard>
  );
}

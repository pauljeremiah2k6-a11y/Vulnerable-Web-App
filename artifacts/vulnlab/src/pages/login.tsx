import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Shield, AlertTriangle, Terminal, Eye, EyeOff } from 'lucide-react';
import { useLogin, getGetMeQueryKey } from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { FlagCapture } from '@/components/FlagCapture';
import { ChallengeLabel } from '@/components/ChallengeLabel';

const schema = z.object({
  username: z.string().min(1, 'Username required'),
  password: z.string().min(1, 'Password required'),
});

type FormData = z.infer<typeof schema>;

export default function Login() {
  const [, setLocation] = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [flag, setFlag] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const login = useLogin();

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { username: '', password: '' },
  });

  const onSubmit = (data: FormData) => {
    setError(null);
    login.mutate(
      { data },
      {
        onSuccess: (result) => {
          queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
          if (result.flag) {
            setFlag(result.flag);
          } else {
            setLocation('/dashboard');
          }
        },
        onError: () => {
          setError('Invalid credentials. Authentication failed.');
        },
      }
    );
  };

  return (
    <div className="min-h-[100dvh] bg-background grid-bg flex flex-col">
      {/* Warning banner */}
      <div className="warning-stripe border-b border-amber-500/40 bg-amber-950/30 px-4 py-2">
        <div className="max-w-md mx-auto flex items-center gap-2">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
          <p className="text-xs text-amber-300">
            FOR SECURITY TRAINING ONLY — Never expose to the internet
          </p>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-8">
            <div className="w-8 h-8 rounded border border-primary/30 bg-primary/10 flex items-center justify-center">
              <Shield className="w-4 h-4 text-primary" />
            </div>
            <div>
              <div className="text-base font-bold tracking-widest text-primary" style={{ fontFamily: 'Space Mono, monospace' }}>
                VULNLAB
              </div>
              <div className="text-[10px] text-muted-foreground" style={{ fontFamily: 'Space Mono, monospace' }}>
                Authentication Portal
              </div>
            </div>
          </div>

          {/* Challenge label */}
          <ChallengeLabel
            number={1}
            title="SQL Injection — Authentication Bypass"
            type="SQL INJECTION"
            hint="The login query is vulnerable. Try: username = admin'-- or ' OR '1'='1 to bypass authentication."
          />

          {/* Form */}
          <div className="border border-border rounded bg-card p-6">
            <div className="mb-5">
              <h1 className="text-base font-semibold text-foreground">Sign In</h1>
              <p className="text-xs text-muted-foreground mt-1">Enter credentials to access the lab environment</p>
            </div>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="username"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs text-muted-foreground tracking-wider uppercase" style={{ fontFamily: 'Space Mono, monospace' }}>
                        Username
                      </FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="enter username"
                          className="bg-background border-input text-sm"
                          style={{ fontFamily: 'Space Mono, monospace' }}
                          data-testid="input-username"
                        />
                      </FormControl>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs text-muted-foreground tracking-wider uppercase" style={{ fontFamily: 'Space Mono, monospace' }}>
                        Password
                      </FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input
                            {...field}
                            type={showPassword ? 'text' : 'password'}
                            placeholder="enter password"
                            className="bg-background border-input text-sm pr-10"
                            style={{ fontFamily: 'Space Mono, monospace' }}
                            data-testid="input-password"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                            data-testid="button-toggle-password"
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </FormControl>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )}
                />

                {error && (
                  <div className="flex items-center gap-2 px-3 py-2 rounded border border-destructive/30 bg-destructive/10">
                    <Terminal className="w-3.5 h-3.5 text-destructive flex-shrink-0" />
                    <span className="text-xs text-destructive" style={{ fontFamily: 'Space Mono, monospace' }} data-testid="text-error">
                      {error}
                    </span>
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={login.isPending}
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90 text-sm font-medium"
                  data-testid="button-submit-login"
                >
                  {login.isPending ? (
                    <span style={{ fontFamily: 'Space Mono, monospace' }}>Authenticating...</span>
                  ) : (
                    'Sign In'
                  )}
                </Button>
              </form>
            </Form>

            <div className="mt-4 pt-4 border-t border-border text-center">
              <span className="text-xs text-muted-foreground">No account? </span>
              <Link
                href="/register"
                className="text-xs text-primary hover:underline"
                data-testid="link-register"
              >
                Register here
              </Link>
            </div>
          </div>

          {/* Hint box */}
          <div className="mt-4 border border-border rounded bg-muted/30 p-3">
            <div className="text-[10px] text-muted-foreground tracking-widest uppercase mb-2" style={{ fontFamily: 'Space Mono, monospace' }}>
              Example Payloads
            </div>
            <div className="space-y-1">
              {[
                "admin'--",
                "' OR '1'='1'--",
                "admin'/*",
              ].map(p => (
                <div
                  key={p}
                  className="text-xs text-primary/80 bg-background/50 rounded px-2 py-1 border border-border/50"
                  style={{ fontFamily: 'Space Mono, monospace' }}
                  data-testid={`payload-${p}`}
                >
                  {p}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {flag && (
        <FlagCapture
          flag={flag}
          onDismiss={() => {
            setFlag(null);
            setLocation('/dashboard');
          }}
        />
      )}
    </div>
  );
}
